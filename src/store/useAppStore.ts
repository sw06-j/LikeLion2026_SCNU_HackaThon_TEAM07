/**
 * 상태 저장소 (zustand).
 *
 *  ┌ 진행 상태 (localStorage 저장) ─ 원천 데이터만: 응답·선택·체크 목록
 *  │   diagnosis, verifications, careerId, focusJobId, checked, reflections, tierSeen, screen
 *  └ 일시 UI 상태 (저장 안 함) ─ 새로고침하면 초기화돼도 되는 것
 *      selectedNodeId, compareTarget, highlightAxis, treeView, guideNodeId, pendingUncheck, toasts
 *
 * 진단 결과·현재 스탯·노드 상태·티어는 저장하지 않는다. 원천 데이터에서 매번 계산한다(src/store/derived.ts).
 * → JSON 가중치를 고쳐도 저장된 숫자와 어긋나지 않고, 노드를 해제해도 해금 상태가 꼬이지 않는다.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { GRAPH, JOBS, nodeLabel } from '../data';
import { computeStates, diffStates, toggleNode } from '../domain/graph';
import type { Answers, AxisId } from '../domain/types';

export type ScreenId = 'diagnosis' | 'result' | 'career' | 'tree' | 'verify' | 'growth';
export const SCREENS: ScreenId[] = ['diagnosis', 'result', 'career', 'tree', 'verify', 'growth'];

export interface MeasurementRecord {
  answers: Answers;
  completedAt: string;
}

export interface Toast {
  id: number;
  tone: 'info' | 'success';
  text: string;
}

export interface ProgressState {
  diagnosis: MeasurementRecord | null;
  verifications: MeasurementRecord[];
  /** jobs.json 의 키. FIXED 직무 또는 OPEN 진로 */
  careerId: string | null;
  /** OPEN 진로에서 레이더로 비교할 후보 직무 */
  focusJobId: string | null;
  /** 사용자가 학습 완료로 표시한 skill 노드 */
  checked: string[];
  /** nodeId → 체크한 자기 점검 항목 키 ('meta-0', 'self' …) */
  reflections: Record<string, string[]>;
  /** 이미 알림을 보여 준 티어 (중복 축하 방지) */
  tierSeen: number;
  screen: ScreenId;
}

export interface UiState {
  selectedNodeId: string | null;
  /** 결과 화면 비교 기준: 'starter' 또는 jobs 키 */
  compareTarget: string;
  highlightAxis: AxisId | null;
  /** null = 화면 폭에 따라 자동 (좁으면 목록) */
  treeView: 'graph' | 'list' | null;
  /** 결과 화면에서 바로 여는 노드 가이드 시트 */
  guideNodeId: string | null;
  pendingUncheck: { nodeId: string; cascade: string[] } | null;
  toasts: Toast[];
}

interface Actions {
  setScreen: (screen: ScreenId) => void;
  completeDiagnosis: (answers: Answers) => void;
  completeVerification: (answers: Answers) => void;
  chooseCareer: (jobId: string) => void;
  setFocusJob: (jobId: string) => void;
  selectNode: (nodeId: string | null) => void;
  /** 체크/해제. 해제가 다른 노드까지 풀면 확인 단계(pendingUncheck)를 거친다 */
  toggleNode: (nodeId: string) => { ok: boolean; missing?: string[] };
  confirmUncheck: () => void;
  cancelUncheck: () => void;
  toggleReflection: (nodeId: string, key: string) => void;
  setCompareTarget: (target: string) => void;
  setHighlightAxis: (axis: AxisId | null) => void;
  setTreeView: (view: 'graph' | 'list') => void;
  openGuide: (nodeId: string | null) => void;
  pushToast: (text: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
  markTierSeen: (level: number) => void;
  resetTreeProgress: () => void;
  resetAll: () => void;
}

export type AppState = ProgressState & UiState & Actions;

const initialProgress: ProgressState = {
  diagnosis: null,
  verifications: [],
  careerId: null,
  focusJobId: null,
  checked: [],
  reflections: {},
  tierSeen: 1,
  screen: 'diagnosis',
};
const initialUi: UiState = {
  selectedNodeId: null,
  compareTarget: 'starter',
  highlightAxis: null,
  treeView: null,
  guideNodeId: null,
  pendingUncheck: null,
  toasts: [],
};

let toastSeq = 0;
const now = () => new Date().toISOString();

/** 데이터(JSON)가 바뀌어 사라진 노드·진로 ID 를 걸러 낸다. 저장값을 믿지 않고 항상 통과시킨다 */
export function sanitizeProgress(p: Partial<ProgressState>): ProgressState {
  const skill = (id: string) => GRAPH.nodes.get(id)?.kind === 'skill';
  const careerId = p.careerId && JOBS[p.careerId] ? p.careerId : null;
  const focus = p.focusJobId && JOBS[p.focusJobId]?.mode === 'FIXED' ? p.focusJobId : null;
  return {
    ...initialProgress,
    ...p,
    careerId,
    focusJobId: focus,
    checked: [...new Set((p.checked ?? []).filter(skill))],
    reflections: Object.fromEntries(Object.entries(p.reflections ?? {}).filter(([id]) => skill(id))),
    verifications: Array.isArray(p.verifications) ? p.verifications : [],
    screen: p.screen && (['diagnosis', 'result', 'career', 'tree', 'verify', 'growth'] as const).includes(p.screen) ? p.screen : 'diagnosis',
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const notify = (text: string, tone: Toast['tone'] = 'info') => {
        const id = ++toastSeq;
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, tone, text }] }));
        setTimeout(() => get().dismissToast(id), 4200);
      };

      /** 체크 목록 변경 + 새로 열린 노드 알림 */
      const applyChecked = (next: string[]) => {
        const before = computeStates(GRAPH, new Set(get().checked));
        const after = computeStates(GRAPH, new Set(next));
        set({ checked: next });
        const { opened, reached } = diffStates(before, after);
        const jobs = reached.filter((id) => GRAPH.nodes.get(id)?.kind === 'job');
        const milestones = reached.filter((id) => GRAPH.nodes.get(id)?.kind === 'milestone');
        if (jobs.length) notify(`${jobs.map(nodeLabel).join(', ')} 노드에 도달했어요`, 'success');
        else if (milestones.length) notify(`${milestones.map(nodeLabel).join(', ')} 단계가 켜졌어요`, 'success');
        if (opened.length) notify(`새로 열림: ${opened.slice(0, 3).map(nodeLabel).join(', ')}${opened.length > 3 ? ` 외 ${opened.length - 3}개` : ''}`);
      };

      return {
        ...initialProgress,
        ...initialUi,

        setScreen: (screen) => set({ screen }),

        completeDiagnosis: (answers) =>
          set({ diagnosis: { answers, completedAt: now() }, screen: 'result', compareTarget: 'starter', highlightAxis: null }),

        completeVerification: (answers) =>
          set((s) => ({ verifications: [...s.verifications, { answers, completedAt: now() }] })),

        chooseCareer: (jobId) => {
          const job = JOBS[jobId];
          if (!job) return;
          set({ careerId: jobId, focusJobId: job.mode === 'FIXED' ? jobId : null, selectedNodeId: null, screen: 'tree' });
        },

        setFocusJob: (jobId) => set({ focusJobId: jobId }),

        selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

        toggleNode: (nodeId) => {
          const checked = new Set(get().checked);
          const r = toggleNode(GRAPH, checked, nodeId);
          if (!r.ok) return { ok: false, missing: r.missing };
          const cascade = r.removed.filter((x) => x !== nodeId);
          if (cascade.length) {
            set({ pendingUncheck: { nodeId, cascade } });
            return { ok: true };
          }
          applyChecked([...r.next]);
          return { ok: true };
        },

        confirmUncheck: () => {
          const pending = get().pendingUncheck;
          if (!pending) return;
          const remove = new Set([pending.nodeId, ...pending.cascade]);
          set({ pendingUncheck: null });
          applyChecked(get().checked.filter((x) => !remove.has(x)));
        },

        cancelUncheck: () => set({ pendingUncheck: null }),

        toggleReflection: (nodeId, key) =>
          set((s) => {
            const current = new Set(s.reflections[nodeId] ?? []);
            if (current.has(key)) current.delete(key);
            else current.add(key);
            return { reflections: { ...s.reflections, [nodeId]: [...current] } };
          }),

        setCompareTarget: (compareTarget) => set({ compareTarget }),
        setHighlightAxis: (highlightAxis) => set({ highlightAxis }),
        setTreeView: (treeView) => set({ treeView }),
        openGuide: (guideNodeId) => set({ guideNodeId }),
        pushToast: notify,
        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
        markTierSeen: (level) => set({ tierSeen: level }),

        resetTreeProgress: () => set({ checked: [], reflections: {}, selectedNodeId: null, pendingUncheck: null }),

        resetAll: () => set({ ...initialProgress, ...initialUi }),
      };
    },
    {
      name: 'skilltree-ai:progress',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // 진행 상태만 저장. UI 상태(선택 노드·모달·토스트·하이라이트)는 저장하지 않는다
      partialize: (s): ProgressState => ({
        diagnosis: s.diagnosis,
        verifications: s.verifications,
        careerId: s.careerId,
        focusJobId: s.focusJobId,
        checked: s.checked,
        reflections: s.reflections,
        tierSeen: s.tierSeen,
        screen: s.screen,
      }),
      // 저장된 값은 항상 정리해서 합친다 (사라진 노드 ID 제거)
      merge: (persisted, current) => ({ ...current, ...sanitizeProgress((persisted ?? {}) as Partial<ProgressState>) }),
      // 스키마가 바뀌면 여기서 옮긴다. v1 → v2 예: if (version < 2) { ... }
      migrate: (persisted) => persisted as ProgressState,
    }
  )
);
