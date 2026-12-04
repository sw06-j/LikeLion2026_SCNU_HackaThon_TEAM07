import { create } from 'zustand';
import {
  CareerSurveyNumericPayload,
  CareerTree,
  ScreenId,
  Stats,
  UnlockedTitle,
} from '../types/career';
import {
  EMPTY_STATS,
  evaluateTree,
  extractUnlockedTitles,
  getNodeSkillKey,
  hydrateTreeWithGlobalSkills,
  passCompositeQuiz,
  toggleLeafNode,
} from '../utils/evaluateTree';
import { deriveBaseStatsFromRiasec } from '../utils/careerSurveyPipeline';
import { WEB_DEV_TREE } from '../data/mockTrees';

const SKILLS_STORAGE_KEY = 'skilltree_unlocked_skills';
const TITLES_STORAGE_KEY = 'skilltree_unlocked_titles';
const SURVEY_STORAGE_KEY = 'skilltree_survey_payload';
const AUTH_TOKEN_KEY = 'skilltree_auth_token';

function loadLocalSurveyPayload(): CareerSurveyNumericPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SURVEY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.R === 'number' &&
      typeof parsed.I === 'number' &&
      typeof parsed.A === 'number' &&
      typeof parsed.S === 'number' &&
      typeof parsed.E === 'number' &&
      typeof parsed.C === 'number'
    ) {
      return parsed as CareerSurveyNumericPayload;
    }
    return null;
  } catch {
    return null;
  }
}

function loadLocalStringArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadLocalTitles(): UnlockedTitle[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TITLES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistProgress(
  unlockedSkillIds: string[],
  unlockedTitles: UnlockedTitle[]
) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(
    SKILLS_STORAGE_KEY,
    JSON.stringify(unlockedSkillIds)
  );
  window.localStorage.setItem(
    TITLES_STORAGE_KEY,
    JSON.stringify(unlockedTitles)
  );

  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    fetch('/api/progress', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ unlockedSkillIds, unlockedTitles }),
    }).catch(() => {
      // Offline / guest fallback already persisted locally
    });
  }
}

function mergeTitles(
  existing: UnlockedTitle[],
  newlyUnlocked: UnlockedTitle[]
): UnlockedTitle[] {
  const map = new Map<string, UnlockedTitle>();
  for (const t of existing) {
    map.set(t.id, t);
  }
  for (const t of newlyUnlocked) {
    if (!map.has(t.id)) {
      map.set(t.id, { ...t, unlockedAt: new Date().toISOString() });
    }
  }
  return Array.from(map.values());
}

interface CareerStoreState {
  // Navigation
  currentScreen: ScreenId;
  isRadarModalOpen: boolean;

  // Onboarding standard survey: numeric-only payload (no raw text/answers)
  surveyNumericPayload: CareerSurveyNumericPayload | null;

  // Persistent Global User Progression (shared across all career trees!)
  unlockedSkillIds: string[];
  unlockedTitles: UnlockedTitle[];

  // Active Career Tree
  activeTree: CareerTree;
  selectedNodeId: string | null;
  selectedComparisonJobId: string | null;

  // Dynamic LLM generation state
  geminiApiKey: string;
  isGeneratingTree: boolean;
  generationError: string | null;

  // Actions
  setScreen: (screen: ScreenId) => void;
  setRadarModalOpen: (open: boolean) => void;
  setSurveyNumericPayload: (payload: CareerSurveyNumericPayload) => void;
  restartSurvey: () => void;
  loadTree: (tree: CareerTree) => void;
  selectNode: (nodeId: string | null) => void;
  toggleLeaf: (nodeId: string, nextChecked?: boolean) => void;
  passCompositeQuiz: (nodeId: string) => void;
  syncProgressFromServer: (token: string) => Promise<void>;
  setSelectedComparisonJobId: (jobId: string | null) => void;
  setGeminiApiKey: (key: string) => void;
  setGeneratingTree: (loading: boolean, error?: string | null) => void;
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

const initialSkills = loadLocalStringArray(SKILLS_STORAGE_KEY);
const initialTitles = loadLocalTitles();
const initialSurveyPayload = loadLocalSurveyPayload();

export const useCareerStore = create<CareerStoreState>((set, get) => ({
  currentScreen: initialSurveyPayload ? 'CAREER_SELECT' : 'ONBOARDING',
  isRadarModalOpen: false,
  surveyNumericPayload: initialSurveyPayload,

  unlockedSkillIds: initialSkills,
  unlockedTitles: initialTitles,

  activeTree: hydrateTreeWithGlobalSkills(WEB_DEV_TREE, initialSkills),
  selectedNodeId: null,
  selectedComparisonJobId: null,

  geminiApiKey: savedApiKey,
  isGeneratingTree: false,
  generationError: null,

  setScreen: (screen) => set({ currentScreen: screen }),

  setRadarModalOpen: (open) => set({ isRadarModalOpen: open }),

  setSurveyNumericPayload: (payload) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(payload));
    }
    set({ surveyNumericPayload: payload });
  },

  restartSurvey: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SURVEY_STORAGE_KEY);
    }
    set({ surveyNumericPayload: null, currentScreen: 'ONBOARDING' });
  },

  loadTree: (tree) => {
    const { unlockedSkillIds, unlockedTitles } = get();
    const freshCopy: CareerTree = {
      ...tree,
      nodes: tree.nodes.map((n) => ({ ...n })),
      edges: tree.edges.map((e) => ({ ...e })),
    };
    // Cross-career transfer: hydrate with user's globally unlocked skill codes!
    const evaluated = hydrateTreeWithGlobalSkills(freshCopy, unlockedSkillIds);
    const nextTitles = mergeTitles(
      unlockedTitles,
      extractUnlockedTitles(evaluated)
    );
    if (nextTitles.length !== unlockedTitles.length) {
      persistProgress(unlockedSkillIds, nextTitles);
    }

    const firstLeaf = evaluated.nodes.find((n) => n.type === 'LEAF');
    set({
      activeTree: evaluated,
      unlockedTitles: nextTitles,
      selectedNodeId: firstLeaf?.id ?? evaluated.nodes[0]?.id ?? null,
      selectedComparisonJobId: null,
      generationError: null,
    });
  },

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  toggleLeaf: (nodeId, nextChecked) =>
    set((state) => {
      const nextTree = toggleLeafNode(state.activeTree, nodeId, nextChecked);
      const target = nextTree.nodes.find((n) => n.id === nodeId);
      const skillSet = new Set(state.unlockedSkillIds);

      if (target && target.type === 'LEAF') {
        const key = getNodeSkillKey(target);
        if (target.checked) {
          skillSet.add(key);
        } else {
          skillSet.delete(key);
        }
      }

      // Also remove composite quiz keys if cascading lock-off reset them
      for (const n of nextTree.nodes) {
        if (n.type === 'COMPOSITE' && n.quiz && !n.quizPassed) {
          skillSet.delete(getNodeSkillKey(n));
        }
      }

      const nextSkills = Array.from(skillSet);
      const nextTitles = mergeTitles(
        state.unlockedTitles,
        extractUnlockedTitles(nextTree)
      );
      persistProgress(nextSkills, nextTitles);

      return {
        activeTree: nextTree,
        unlockedSkillIds: nextSkills,
        unlockedTitles: nextTitles,
      };
    }),

  passCompositeQuiz: (nodeId) =>
    set((state) => {
      const nextTree = passCompositeQuiz(state.activeTree, nodeId);
      const target = nextTree.nodes.find((n) => n.id === nodeId);
      const skillSet = new Set(state.unlockedSkillIds);
      if (target && target.quizPassed) {
        skillSet.add(getNodeSkillKey(target));
      }
      const nextSkills = Array.from(skillSet);
      const nextTitles = mergeTitles(
        state.unlockedTitles,
        extractUnlockedTitles(nextTree)
      );
      persistProgress(nextSkills, nextTitles);

      return {
        activeTree: nextTree,
        unlockedSkillIds: nextSkills,
        unlockedTitles: nextTitles,
      };
    }),

  syncProgressFromServer: async (token: string) => {
    try {
      const res = await fetch('/api/progress', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        unlockedSkillIds?: string[];
        unlockedTitles?: UnlockedTitle[];
      };

      const state = get();
      // Union of server progress + any guest progress unlocked before logging in
      const mergedSkills = Array.from(
        new Set([
          ...(data.unlockedSkillIds ?? []),
          ...state.unlockedSkillIds,
        ])
      );
      const hydratedTree = hydrateTreeWithGlobalSkills(
        evaluateTree(state.activeTree),
        mergedSkills
      );
      const mergedTitles = mergeTitles(
        mergeTitles(data.unlockedTitles ?? [], state.unlockedTitles),
        extractUnlockedTitles(hydratedTree)
      );

      set({
        unlockedSkillIds: mergedSkills,
        unlockedTitles: mergedTitles,
        activeTree: hydratedTree,
      });

      persistProgress(mergedSkills, mergedTitles);
    } catch {
      // Ignore network errors silently
    }
  },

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
}));

export function getEffectiveBaseStats(
  payload: CareerSurveyNumericPayload | null
): Stats {
  return payload
    ? deriveBaseStatsFromRiasec(payload)
    : DEFAULT_BASE_STATS ?? EMPTY_STATS;
}
