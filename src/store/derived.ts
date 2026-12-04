/**
 * 파생값 훅 — 저장하지 않고 원천 상태에서 계산한다.
 * zustand v5 에서는 셀렉터가 새 객체를 돌려주면 무한 렌더가 나므로, 원천 필드만 골라 받고 useMemo 로 계산한다.
 */
import { useMemo } from 'react';
import { AXES, DATA, GRAPH, JOBS, dependencyLabel } from '../data';
import { recommendCareers } from '../domain/career';
import { diagnose, type DiagnosisResult } from '../domain/diagnosis';
import { careerView, computeStates, deriveEdges, isDoneState, progressOf, type NodeState, type TreeView } from '../domain/graph';
import { computeTier, type GrowthMetrics, type TierStatus } from '../domain/growth';
import { addWeights, balanceIndex, fillStats, meanOf, meetsBaseline } from '../domain/stats';
import type { JobDef, Stats } from '../domain/types';
import { axisLabel } from '../data';
import { useAppStore } from './useAppStore';

export function useDiagnosisResult(): DiagnosisResult | null {
  const record = useAppStore((s) => s.diagnosis);
  return useMemo(() => (record ? diagnose(DATA.diagnosis, AXES, record.answers) : null), [record]);
}

/** 검증 테스트 기록을 같은 척도의 결과로 (오래된 순) */
export function useVerificationResults(): { result: DiagnosisResult; completedAt: string }[] {
  const records = useAppStore((s) => s.verifications);
  return useMemo(
    () =>
      records.map((r) => ({
        completedAt: r.completedAt,
        result: diagnose({ ...DATA.diagnosis, questions: DATA.verification.questions }, AXES, r.answers),
      })),
    [records]
  );
}

export function useNodeStates(): Map<string, NodeState> {
  const checked = useAppStore((s) => s.checked);
  return useMemo(() => computeStates(GRAPH, new Set(checked)), [checked]);
}

/** 현재 스탯 = 진단 스탯 + 체크한 skill 가중치 합 (0~100) */
export function useCurrentStats(): Stats {
  const diagnosis = useDiagnosisResult();
  const checked = useAppStore((s) => s.checked);
  const states = useNodeStates();
  return useMemo(() => {
    const base = diagnosis?.stats ?? fillStats(DATA.diagnosis.scoring.floor);
    const done = checked.filter((id) => states.get(id) === 'checked');
    return addWeights(base, done.map((id) => GRAPH.nodes.get(id)?.weight));
  }, [diagnosis, checked, states]);
}

export function useCareer(): { job: JobDef | null; view: TreeView | null } {
  const careerId = useAppStore((s) => s.careerId);
  return useMemo(() => {
    if (!careerId || !JOBS[careerId]) return { job: null, view: null };
    return { job: JOBS[careerId], view: careerView(GRAPH, JOBS, careerId) };
  }, [careerId]);
}

export function useViewEdges(view: TreeView | null) {
  return useMemo(() => (view ? deriveEdges(GRAPH, view.visible) : []), [view]);
}

export interface JobProgress {
  job: JobDef;
  reached: boolean;
  /** 트리 조건 근접도 0~100 */
  progress: number;
  /** 5축 기준 충족 축 수 */
  axesMet: number;
}

export function useJobProgress(jobIds: string[]): JobProgress[] {
  const states = useNodeStates();
  const stats = useCurrentStats();
  const key = jobIds.join();
  return useMemo(
    () =>
      jobIds.map((id) => {
        const job = JOBS[id];
        const root = job.root!;
        const reached = states.get(root) === 'reached';
        const progress = reached ? 100 : Math.round(100 * progressOf(GRAPH, GRAPH.conditionOf.get(root), states));
        const axesMet = AXES.filter((a) => stats[a.id] >= (job.minBaseline?.[a.id] ?? 0)).length;
        return { job, reached, progress, axesMet };
      }),
    [key, states, stats] // jobIds 배열은 매 렌더 새로 만들어지므로 내용(key)으로 비교
  );
}

/** 지금 비교할 직무: FIXED 면 그 직무, OPEN 이면 선택한 후보(없으면 가장 가까운 후보) */
export function useFocusJob(): JobDef | null {
  const { job } = useCareer();
  const focusJobId = useAppStore((s) => s.focusJobId);
  const candidates = useJobProgress(job?.mode === 'OPEN' ? job.targets ?? [] : []);
  if (!job) return null;
  if (job.mode === 'FIXED') return job;
  if (focusJobId && job.targets?.includes(focusJobId)) return JOBS[focusJobId];
  return [...candidates].sort((a, b) => b.progress - a.progress)[0]?.job ?? null;
}

export function useRecommendations() {
  const diagnosis = useDiagnosisResult();
  return useMemo(() => (diagnosis ? recommendCareers(diagnosis, DATA.jobs, GRAPH, axisLabel) : []), [diagnosis]);
}

/** 가장 최근 측정(검증이 있으면 검증, 없으면 진단) */
export function useLatestMeasurement() {
  const diagnosis = useDiagnosisResult();
  const verifications = useVerificationResults();
  return useMemo(() => {
    const last = verifications[verifications.length - 1];
    if (last) return { source: 'verification' as const, result: last.result };
    return diagnosis ? { source: 'diagnosis' as const, result: diagnosis } : null;
  }, [diagnosis, verifications]);
}

export function useGrowth(): { metrics: GrowthMetrics; tier: TierStatus } {
  const stats = useCurrentStats();
  const states = useNodeStates();
  const checked = useAppStore((s) => s.checked);
  const reflections = useAppStore((s) => s.reflections);
  const verifications = useAppStore((s) => s.verifications);
  const focusJob = useFocusJob();
  const latest = useLatestMeasurement();
  return useMemo(() => {
    const reflectionDone = Object.entries(reflections).filter(([id, keys]) => {
      const meta = DATA.nodesMeta[id];
      return meta && keys.length >= meta.metacognitionCheck.length + 1;
    }).length;
    const metrics: GrowthMetrics = {
      mean: meanOf(stats),
      balance: balanceIndex(stats),
      checked: checked.filter((id) => states.get(id) === 'checked').length,
      reflections: reflectionDone,
      verified: verifications.length,
      jobReached: [...states].some(([id, s]) => GRAPH.nodes.get(id)?.kind === 'job' && isDoneState(s)),
      meetsBaseline: focusJob?.minBaseline ? meetsBaseline(stats, focusJob.minBaseline) : false,
      dependency: latest?.result.dependency.level.id ?? 'DELEGATING',
    };
    return { metrics, tier: computeTier(DATA.growth, metrics, dependencyLabel) };
  }, [stats, states, checked, reflections, verifications, focusJob, latest]);
}
