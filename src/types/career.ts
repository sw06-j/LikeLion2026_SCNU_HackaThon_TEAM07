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
  CERTIFICATION: '공인자격',
  EXAM: '필기·기출',
  EXPERIENCE: '현장실무',
  ARTIFACT: '실전과제',
};

export interface LeafQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamScheduleInfo {
  examName: string; // 시험명
  scheduleText: string; // 시행 일정 / 접수 주기 안내
  officialUrl: string; // 공식 접수처 URL
}

export interface BookRecommendation {
  title: string; // 도서명
  author: string; // 저자 / 출판사
  purchaseUrl: string; // 구매 링크 (교보문고 등)
  coverUrl?: string; // 도서 표지 이미지 URL (로드 실패 시 커버 카드 폴백)
  coverTone?: 'cyan' | 'amber' | 'emerald' | 'violet' | 'rose' | 'blue';
}

export interface AIGuide {
  badPrompt: string; // AI 의존적/나쁜 질문 예시
  goodPrompt: string; // 사고력 확장/올바른 질문 예시
  tip: string; // 학습 핵심 팁
}

export interface TreeNode {
  id: string;
  skillCode?: string; // 전직 시 직업 간 공유되는 전역 기술 고유번호 (예: SKILL-HTML, SKILL-JAVA)
  label: string;
  description: string;
  type: 'LEAF' | 'COMPOSITE';
  tier: number; // 0: Leaf, 1: Sub-tech, 2: Track, 3: Job, 4: Master/Architect

  // LEAF 전용
  checked?: boolean;
  category?: LeafCategory;
  verificationCriteria?: string; // YES/NO로 증명 가능한 객관적 달성 기준
  officialSource?: string; // 발급기관 / 공식 출처 (예: 한국산업인력공단 Q-Net, NCS 등)
  sourceUrl?: string; // 선택적 근거 URL (Grounding 출처 등)
  examSchedule?: ExamScheduleInfo; // 자격증/공인시험 일정 정보
  recommendedBooks?: BookRecommendation[]; // 추천 참고서 목록 (구매 링크 + 표지)
  statsWeight?: Partial<Stats>;
  aiGuide?: AIGuide;

  // LEAF & COMPOSITE 공통 (필요한 상위 노드에도 종합 검증 퀴즈 탑재 가능)
  quiz?: LeafQuiz;

  // COMPOSITE 전용
  unlocked?: boolean;
  quizPassed?: boolean; // 상위 노드에 quiz가 있을 때 통과 여부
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

// Holland RIASEC 표준 직업흥미 6유형 (점수 범위: 유형별 8문항 합산 8 ~ 40점)
export type RiasecKey = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export type RiasecScores = Record<RiasecKey, number>; // 8 ~ 40 scale

export const RIASEC_KEYS: RiasecKey[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export const RIASEC_LABELS: Record<RiasecKey, string> = {
  R: '현실형 (R)',
  I: '탐구형 (I)',
  A: '예술형 (A)',
  S: '사회형 (S)',
  E: '진취형 (E)',
  C: '관습형 (C)',
};

export type LikertScore = 1 | 2 | 3 | 4 | 5;

/**
 * 표준 진로 설문 파이프라인의 순수 6개 수치 출력 Payload.
 * 설문 원문/텍스트 응답을 일절 포함하지 않고 RIASEC 6개 숫자(8~40)만 하위 모듈에 전달합니다.
 */
export type CareerSurveyNumericPayload = RiasecScores;

export interface DiagnosticResult extends CareerSurveyNumericPayload {
  aiDependencyGrade: AIDependencyGrade;
  interests: string[]; // e.g., ['tech', 'education', 'culinary', 'public']
  summary: string;
}

export interface UnlockedTitle {
  id: string;
  label: string;
  unlockedAt?: string;
}

export interface JobMatchInfo {
  node: TreeNode;
  unlocked: boolean;
  conditionProgress: number; // 0 ~ 100
  statAchievementRate: number; // 0 ~ 100
  overallMatchScore: number; // 0 ~ 100
}
