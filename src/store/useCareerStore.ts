import { create } from 'zustand';
import {
  CareerSurveyNumericPayload,
  CareerTree,
  ScreenId,
  Stats,
} from '../types/career';
import {
  EMPTY_STATS,
  evaluateTree,
  toggleLeafNode,
} from '../utils/evaluateTree';
import { deriveBaseStatsFromRiasec } from '../utils/careerSurveyPipeline';
import { WEB_DEV_TREE } from '../data/mockTrees';
import { CHARACTER_STORAGE_KEY, sanitizeCharacterId } from '../characters/characters';

interface CareerStoreState {
  // Navigation
  currentScreen: ScreenId;
  isRadarModalOpen: boolean;

  // Onboarding standard survey: numeric-only payload (no raw text/answers)
  surveyNumericPayload: CareerSurveyNumericPayload | null;

  // Active Career Tree
  activeTree: CareerTree;
  selectedNodeId: string | null;
  selectedComparisonJobId: string | null; // OPEN 모드에서 레이더 차트 비교 직무 오버라이드

  // Dynamic LLM generation state
  geminiApiKey: string;
  isGeneratingTree: boolean;
  generationError: string | null;

  // 학습 캐릭터 (브라우저 단위로 기억)
  characterId: string;

  // Actions
  setScreen: (screen: ScreenId) => void;
  setRadarModalOpen: (open: boolean) => void;
  setSurveyNumericPayload: (payload: CareerSurveyNumericPayload) => void;
  loadTree: (tree: CareerTree) => void;
  selectNode: (nodeId: string | null) => void;
  toggleLeaf: (nodeId: string, nextChecked?: boolean) => void;
  resetTreeProgress: () => void;
  setSelectedComparisonJobId: (jobId: string | null) => void;
  setGeminiApiKey: (key: string) => void;
  setGeneratingTree: (loading: boolean, error?: string | null) => void;
  setCharacter: (id: string) => void;
  /** 로그아웃·계정 전환 시 진행 상태를 처음으로 (브라우저 설정인 API 키는 유지) */
  resetSession: () => void;
}

const DEFAULT_BASE_STATS: Stats = {
  theory: 15,
  practice: 15,
  problemSolving: 15,
  creativity: 15,
  communication: 15,
  aiLiteracy: 15,
};

const savedApiKey =
  typeof window !== 'undefined'
    ? window.localStorage.getItem('skilltree_gemini_api_key') ?? ''
    : '';

const savedCharacterId = (() => {
  try {
    return sanitizeCharacterId(
      typeof window !== 'undefined' ? window.localStorage.getItem(CHARACTER_STORAGE_KEY) : null
    );
  } catch {
    return sanitizeCharacterId(null);
  }
})();

export const useCareerStore = create<CareerStoreState>((set, get) => ({
  currentScreen: 'ONBOARDING',
  isRadarModalOpen: false,
  surveyNumericPayload: null,

  activeTree: evaluateTree(WEB_DEV_TREE),
  selectedNodeId: null,
  selectedComparisonJobId: null,

  geminiApiKey: savedApiKey,
  isGeneratingTree: false,
  generationError: null,

  characterId: savedCharacterId,

  setScreen: (screen) => set({ currentScreen: screen }),

  setRadarModalOpen: (open) => set({ isRadarModalOpen: open }),

  setSurveyNumericPayload: (payload) => set({ surveyNumericPayload: payload }),

  loadTree: (tree) => {
    const freshCopy: CareerTree = {
      ...tree,
      nodes: tree.nodes.map((n) => ({ ...n })),
      edges: tree.edges.map((e) => ({ ...e })),
    };
    const evaluated = evaluateTree(freshCopy);
    const firstLeaf = evaluated.nodes.find((n) => n.type === 'LEAF');
    set({
      activeTree: evaluated,
      selectedNodeId: firstLeaf?.id ?? evaluated.nodes[0]?.id ?? null,
      selectedComparisonJobId: null,
      generationError: null,
    });
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  toggleLeaf: (nodeId, nextChecked) =>
    set((state) => ({
      activeTree: toggleLeafNode(state.activeTree, nodeId, nextChecked),
    })),

  resetTreeProgress: () =>
    set((state) => {
      const resetNodes = state.activeTree.nodes.map((n) =>
        n.type === 'LEAF' ? { ...n, checked: false } : { ...n, unlocked: false }
      );
      return {
        activeTree: evaluateTree({ ...state.activeTree, nodes: resetNodes }),
      };
    }),

  setSelectedComparisonJobId: (jobId) =>
    set({ selectedComparisonJobId: jobId }),

  setGeminiApiKey: (key) => {
    if (typeof window !== 'undefined') {
      if (key.trim()) {
        window.localStorage.setItem('skilltree_gemini_api_key', key.trim());
      } else {
        window.localStorage.removeItem('skilltree_gemini_api_key');
      }
    }
    set({ geminiApiKey: key.trim() });
  },

  setGeneratingTree: (loading, error = null) =>
    set({ isGeneratingTree: loading, generationError: error }),

  setCharacter: (id) => {
    const characterId = sanitizeCharacterId(id);
    try {
      window.localStorage.setItem(CHARACTER_STORAGE_KEY, characterId);
    } catch {
      /* 저장 실패해도 이번 세션에서는 유지 */
    }
    set({ characterId });
  },

  resetSession: () => {
    const { geminiApiKey, characterId } = get();
    set({ ...useCareerStore.getInitialState(), geminiApiKey, characterId });
  },
}));

export function getEffectiveBaseStats(
  payload: CareerSurveyNumericPayload | null
): Stats {
  return payload
    ? deriveBaseStatsFromRiasec(payload)
    : DEFAULT_BASE_STATS ?? EMPTY_STATS;
}
