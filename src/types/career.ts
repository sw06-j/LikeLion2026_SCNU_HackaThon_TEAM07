export type StatKey =
  | 'theory'
  | 'practice'
  | 'problemSolving'
  | 'creativity'
  | 'communication'
  | 'aiLiteracy';

export type Stats = Record<StatKey, number>; // 0 ~ 100 scale

export const STAT_KEYS: StatKey[] = [
  'theory',
  'practice',
  'problemSolving',
  'creativity',
  'communication',
  'aiLiteracy',
];

export const STAT_LABELS: Record<StatKey, string> = {
  theory: '기초 이론',
  practice: '실무 숙련도',
  problemSolving: '문제 해결력',
  creativity: '창의/응용력',
  communication: '소통/전달력',
  aiLiteracy: 'AI 활용력',
};

export interface AIGuide {
  badPrompt: string; // AI 의존적/나쁜 질문 예시
  goodPrompt: string; // 사고력 확장/올바른 질문 예시
  tip: string; // 학습 핵심 팁
}

export interface TreeNode {
  id: string;
  label: string;
  description: string;
  type: 'LEAF' | 'COMPOSITE';
  tier: number; // 0: Leaf, 1: Mid, 2: Root(Job)

  // LEAF 전용
  checked?: boolean;
  statsWeight?: Partial<Stats>;
  aiGuide?: AIGuide;

  // COMPOSITE 전용
  unlocked?: boolean;
  unlockConditions?: string[][]; // OR of ANDs (노드 ID 배열)
  requiredMinStats?: Stats; // 최종 직업 노드일 경우 다각형 그래프의 회색 기준선
}

export interface CareerTree {
  id: string;
  mode: 'FIXED' | 'OPEN';
  title: string;
  nodes: TreeNode[];
  edges: { source: string; target: string }[]; // source(하위) -> target(상위)
}

export type ScreenId = 'ONBOARDING' | 'CAREER_SELECT' | 'DASHBOARD';

export type AIDependencyGrade = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface DiagnosticResult {
  baseStats: Stats;
  aiDependencyScore: number; // 0 ~ 100 (높을수록 복붙 의존도 높음)
  aiDependencyGrade: AIDependencyGrade;
  interests: string[]; // e.g., ['tech', 'education', 'culinary', 'public']
  summary: string;
}

export interface JobMatchInfo {
  node: TreeNode;
  unlocked: boolean;
  conditionProgress: number; // 0 ~ 100
  statAchievementRate: number; // 0 ~ 100
  overallMatchScore: number; // 0 ~ 100
}
