/**
 * 자가진단 결과 — 설문 제출 즉시(대기 없이) 표 + 레이더 + 의존도 카드 + 다음 행동을 한 화면에.
 * 계산은 전부 동기 순수 함수라 로딩 상태가 없다. 비교 기준 전환·축 하이라이트는 일시 UI 상태.
 */
import { useMemo } from 'react';
import { BookOpen, Compass, Network, RotateCcw, ShieldCheck, Sprout } from 'lucide-react';
import { AXES, DATA, JOBS, nodeLabel } from '../data';
import { compareRows } from '../domain/stats';
import type { Stats } from '../domain/types';
import { useAppStore } from '../store/useAppStore';
import { useDiagnosisResult, useGrowth, useRecommendations } from '../store/derived';
import { DiagnosisResultTable } from '../components/diagnosis/DiagnosisResultTable';
import { RadarLegend, RadarOrSpiderDiagram } from '../components/diagnosis/RadarOrSpiderDiagram';
import { DependencyGradeCard } from '../components/diagnosis/DependencyGradeCard';
import { NextActionRouter, type NextAction } from '../components/diagnosis/NextActionRouter';
import { NodeGuidePanel } from '../components/tree/NodeGuidePanel';
import { Modal } from '../components/ui/Modal';
import { Button, Card, CardTitle, SegmentedControl } from '../components/ui/primitives';

export function DiagnosisResultScreen() {
  const result = useDiagnosisResult();
  const record = useAppStore((s) => s.diagnosis);
  const careerId = useAppStore((s) => s.careerId);
  const verifications = useAppStore((s) => s.verifications.length);
  const compareTarget = useAppStore((s) => s.compareTarget);
  const setCompareTarget = useAppStore((s) => s.setCompareTarget);
  const highlight = useAppStore((s) => s.highlightAxis);
  const setHighlight = useAppStore((s) => s.setHighlightAxis);
  const setScreen = useAppStore((s) => s.setScreen);
  const guideNodeId = useAppStore((s) => s.guideNodeId);
  const openGuide = useAppStore((s) => s.openGuide);
  const recs = useRecommendations();
  const { tier } = useGrowth();

  // 비교 기준: 입문 기준선 + 관심 직무(없으면 추천 1순위) 최소 기준
  const options = useMemo(() => {
    const starter = { value: 'starter', label: DATA.diagnosis.starterBaseline.label };
    const jobIds = Object.values(JOBS)
      .filter((j) => j.mode === 'FIXED' && result?.interest && j.interest === result.interest)
      .map((j) => j.id);
    const picks = jobIds.length ? jobIds : recs.slice(0, 1).map((r) => r.jobId);
    return [starter, ...picks.map((id) => ({ value: id, label: `${JOBS[id].label} 최소 기준` }))];
  }, [result, recs]);

  if (!result || !record) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="mb-4 text-sm text-slate-300">아직 진단 결과가 없어요.</p>
        <Button variant="primary" onClick={() => setScreen('diagnosis')}>
          자가진단 시작하기
        </Button>
      </main>
    );
  }

  const target = options.some((o) => o.value === compareTarget) ? compareTarget : 'starter';
  const job = target === 'starter' ? null : JOBS[target];
  const reference: Stats = job?.minBaseline ?? DATA.diagnosis.starterBaseline.values;
  const referenceLabel = job ? `${job.label} 최소 기준` : DATA.diagnosis.starterBaseline.label;
  const rows = compareRows(AXES, result.stats, reference, DATA.axes.nearRange);
  const count = (b: string) => rows.filter((r) => r.band === b).length;
  const startNode = recs[0]?.startNodes[0] ?? 'ai-basics';

  const actions: NextAction[] = [
    {
      id: 'tree',
      label: '테크트리 보기',
      description: careerId ? `${JOBS[careerId].label} 트리를 이어서 봐요` : '진로를 고르면 바로 열려요',
      icon: <Network className="h-5 w-5" aria-hidden />,
      primary: Boolean(careerId),
      onSelect: () => setScreen(careerId ? 'tree' : 'career'),
    },
    {
      id: 'career',
      label: '진로 추천',
      description: recs.length ? `추천 1순위: ${JOBS[recs[0].jobId].label}` : '직무를 직접 입력하거나 추천을 받아요',
      icon: <Compass className="h-5 w-5" aria-hidden />,
      primary: !careerId,
      onSelect: () => setScreen('career'),
    },
    {
      id: 'guide',
      label: '가이드 보기',
      description: `'${nodeLabel(startNode)}'부터 AI 활용 가이드를 봐요`,
      icon: <BookOpen className="h-5 w-5" aria-hidden />,
      onSelect: () => openGuide(startNode),
    },
    {
      id: 'verify',
      label: '검증 테스트',
      description: '가이드를 적용해 본 뒤 축이 움직였는지 확인해요',
      badge: verifications ? `${verifications}회` : undefined,
      icon: <ShieldCheck className="h-5 w-5" aria-hidden />,
      onSelect: () => setScreen('verify'),
    },
    {
      id: 'growth',
      label: '캐릭터·티어',
      description: `지금 ${tier.current.level}단계 · ${tier.current.label}`,
      icon: <Sprout className="h-5 w-5" aria-hidden />,
      onSelect: () => setScreen('growth'),
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-400">자가진단 결과 · {new Date(record.completedAt).toLocaleDateString('ko-KR')}</p>
          <h1 className="mt-0.5 text-xl font-extrabold text-white sm:text-2xl">지금 나의 5축과 AI 사용 방식</h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-300">{result.summary}</p>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setScreen('diagnosis')}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> 다시 진단
        </Button>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-xs font-semibold text-slate-400">비교 기준</span>
        <SegmentedControl label="비교 기준" value={target} options={options} onChange={setCompareTarget} />
        <span className="text-xs text-slate-400">
          위 <b className="text-emerald-300">{count('above')}</b> · 근처 <b className="text-slate-200">{count('near')}</b> · 아래 <b className="text-amber-200">{count('below')}</b>
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,0.95fr)]">
        <Card aria-labelledby="radar-title">
          <CardTitle id="radar-title">방사형 다이어그램</CardTitle>
          <RadarOrSpiderDiagram
            axes={AXES}
            reference={{ label: referenceLabel, values: reference }}
            current={{ label: '진단 스탯', values: result.stats }}
            nearRange={DATA.axes.nearRange}
            highlightAxis={highlight}
            onHighlight={setHighlight}
            domainMax={job ? 100 : 'auto'}
            ariaLabel={`5축 진단 스탯과 ${referenceLabel} 비교. 기준 위 ${count('above')}축, 근처 ${count('near')}축, 아래 ${count('below')}축`}
            describedBy="result-table"
          />
          <RadarLegend referenceLabel={referenceLabel} currentLabel="진단 스탯" />
        </Card>

        <Card aria-labelledby="table-title">
          <CardTitle id="table-title">5축 역량 표</CardTitle>
          <DiagnosisResultTable
            id="result-table"
            caption={job ? '직무 최소 기준은 서비스 참고값이에요. 자가진단 기반 추정치예요.' : DATA.diagnosis.starterBaseline.note}
            rows={rows}
            highlightAxis={highlight}
            onHighlight={setHighlight}
          />
        </Card>

        <div className="lg:col-span-2 xl:col-span-1">
          <DependencyGradeCard dependency={result.dependency} levels={DATA.diagnosis.dependencyLevels} note={result.dependency.nonUser ? DATA.diagnosis.notes.NON_USER : undefined} />
        </div>
      </div>

      <div className="mt-5">
        <NextActionRouter actions={actions} />
      </div>

      <Modal open={guideNodeId !== null} onClose={() => openGuide(null)} title="노드 가이드" size="lg">
        {guideNodeId && <NodeGuidePanel nodeId={guideNodeId} onSelectNode={(id) => openGuide(id)} />}
      </Modal>
    </main>
  );
}
