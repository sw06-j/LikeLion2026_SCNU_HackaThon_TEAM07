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

export type LeafCategory = 'CERTIFICATION' | 'EXAM' | 'EXPERIENCE' | 'ARTIFACT';

export const LEAF_CATEGORY_LABELS: Record<LeafCategory, string> = {
  CERTIFICATION: '자격증',
  EXAM: '공인시험',
  EXPERIENCE: '실무경험',
  ARTIFACT: '검증산출물',
};

export interface LeafQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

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
  category?: LeafCategory;
  verificationCriteria?: string; // YES/NO로 증명 가능한 객관적 달성 기준
  officialSource?: string; // 발급기관 / 공식 출처 (예: 한국산업인력공단 Q-Net, NCS 등)
  sourceUrl?: string; // 선택적 근거 URL (Grounding 출처 등)
  quiz?: LeafQuiz; // 통과해야 해금되는 기초 검증 퀴즈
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
