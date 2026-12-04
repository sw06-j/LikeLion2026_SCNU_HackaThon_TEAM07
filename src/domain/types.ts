/**
 * 도메인 타입. JSON(src/data/*.json)의 모양을 그대로 옮긴 것이다.
 * 축 ID 목록만 코드에 고정한다 — 노드 가중치·기준선·설문 점수가 모두 이 키로 합산되므로,
 * JSON 쪽 axes.json 과 순서까지 같은지 data.test.ts 가 검사한다.
 */

export const AXIS_IDS = ['theory', 'implementation', 'design', 'problemSolving', 'aiLiteracy'] as const;
export type AxisId = (typeof AXIS_IDS)[number];
export type Stats = Record<AxisId, number>;
export type AxisWeights = Partial<Record<AxisId, number>>;

/* ── axes.json ─────────────────────────────────────────────── */
export type Band = 'above' | 'near' | 'below';
export interface AxisDef {
  id: AxisId;
  label: string;
  short: string;
  description: string;
  reading: Record<Band, string>;
}
export interface AxesConfig {
  version: number;
  scale: { min: number; max: number };
  /** |현재 − 기준| 이 이 값보다 작으면 '기준 근처' */
  nearRange: number;
  axes: AxisDef[];
}

/* ── diagnosis.json / verification.json ───────────────────── */
export interface SurveyOption {
  id: string;
  label: string;
  sub?: string;
  weight?: AxisWeights;
  /** AI 의존 점수. 5축과 따로 합산한다 */
  dependency?: number;
  interest?: string;
  tags?: string[];
}
export interface SurveyQuestion {
  id: string;
  step: string;
  text: string;
  hint?: string;
  options: SurveyOption[];
}
/** questionId → optionId (단일 선택) */
export type Answers = Record<string, string>;

export type DependencyLevelId = 'CENTERED' | 'BALANCED' | 'LEANING' | 'DELEGATING';
export type Tone = 'emerald' | 'cyan' | 'amber' | 'orange';
export interface DependencyLevel {
  id: DependencyLevelId;
  label: string;
  /** 이 등급의 상한 점수(0~100, 포함) */
  max: number;
  tone: Tone;
  summary: string;
  nextStep: string;
}
export interface DiagnosisConfig {
  version: number;
  scoring: { floor: number; cap: number };
  starterBaseline: { label: string; note: string; values: Stats };
  questions: SurveyQuestion[];
  dependencyLevels: DependencyLevel[];
  notes: Record<string, string>;
}
export interface VerificationConfig {
  version: number;
  movementThreshold: number;
  intro: string;
  questions: SurveyQuestion[];
}

/* ── tree.json ────────────────────────────────────────────── */
/** 해금 조건식. 문자열 = 그 노드가 완료됨. all = AND, any = OR, 섞어서 중첩 가능 */
export type Condition = string | { all: Condition[] } | { any: Condition[] };
export type NodeKind = 'skill' | 'milestone' | 'job';
export interface TreeNodeDef {
  id: string;
  label: string;
  kind: NodeKind;
  description?: string;
  /** 대표 축(배지·색). weight 중 가장 큰 축이어야 한다 */
  axis?: AxisId;
  /** 완료 시 더해지는 축 점수 */
  weight?: AxisWeights;
  /** 모두 완료해야 하는 선수 노드 (AND) */
  requires?: string[];
  /** 추가 조건식 (AND/OR 혼합). requires 와 함께 모두 만족해야 열린다 */
  conditions?: Condition;
}
export interface TreeConfig {
  version: number;
  nodes: TreeNodeDef[];
}

/* ── jobs.json ────────────────────────────────────────────── */
export type CareerMode = 'FIXED' | 'OPEN';
export interface JobDef {
  id: string;
  label: string;
  mode: CareerMode;
  /** FIXED: 트리 맨 위에 고정되는 직무 노드 ID. OPEN: null */
  root: string | null;
  /** OPEN: 도달 후보 직무(jobs 의 키) */
  targets?: string[];
  interest?: string;
  summary: string;
  /** FIXED: 레이더 회색 기준선 */
  minBaseline?: Stats;
  /** 필수는 아니지만 기준선을 채우는 데 도움 되는 노드 */
  recommended?: string[];
  keywords: string[];
}
export interface JobsConfig {
  version: number;
  jobs: Record<string, JobDef>;
  undecidedKeywords: string[];
  examples: string[];
}

/* ── nodesMeta.json ───────────────────────────────────────── */
export interface NodeMeta {
  summary: string;
  badPatterns: string[];
  goodPromptTemplate: string;
  metacognitionCheck: string[];
  selfCheck: string;
}

/* ── growth.json ──────────────────────────────────────────── */
export interface TierCriteria {
  checked?: number;
  mean?: number;
  balance?: number;
  reflections?: number;
  verified?: number;
  jobReached?: boolean;
  meetsBaseline?: boolean;
  maxDependency?: DependencyLevelId;
}
export interface TierDef {
  level: number;
  id: string;
  label: string;
  icon: string;
  criteria: TierCriteria;
  message: string;
}
export interface RewardDef {
  id: string;
  tier: number;
  title: string;
  description: string;
  items: string[];
}
export interface GrowthConfig {
  version: number;
  tiers: TierDef[];
  rewards: RewardDef[];
}
