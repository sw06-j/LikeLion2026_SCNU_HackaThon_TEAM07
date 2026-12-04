import {
  AIDependencyGrade,
  CareerSurveyNumericPayload,
  LikertScore,
  RIASEC_KEYS,
  RiasecKey,
  RiasecScores,
  STAT_KEYS,
  Stats,
} from '../types/career';

export type SurveyCategory = 'RIASEC' | 'COMPETENCY' | 'AI_HABIT';

export interface StandardSurveyItem {
  id: string;
  code: string;
  category: SurveyCategory;
  prompt: string;
  riasecKey?: RiasecKey;
  statKey?: keyof Stats;
  /** true일 경우 역채점 (6 - raw) 적용 */
  reverseForStat?: boolean;
  /** AI 의존도 산출 방향: 'DIRECT'는 높을수록 의존, 'REVERSE'는 높을수록 주도적 */
  aiDependencyDirection?: 'DIRECT' | 'REVERSE';
}

export type SurveyResponseMap = Record<string, LikertScore>;

export const LIKERT_SCALE_OPTIONS: { score: LikertScore; label: string; shortLabel: string }[] = [
  { score: 1, label: '전혀 그렇지 않다', shortLabel: '전혀 아님' },
  { score: 2, label: '그렇지 않은 편이다', shortLabel: '아닌 편' },
  { score: 3, label: '보통이다', shortLabel: '보통' },
  { score: 4, label: '그런 편이다', shortLabel: '그런 편' },
  { score: 5, label: '매우 그렇다', shortLabel: '매우 그렇다' },
];

/**
 * 표준 진로 설문조사 문항 (Holland RIASEC 6유형 + 진로개발 핵심역량 4축 + AI 활용/의존도 2문항)
 * 모든 문항은 표준 리커트 5점 척도(1~5)로 응답합니다.
 */
export const STANDARD_SURVEY_ITEMS: StandardSurveyItem[] = [
  // 1. Holland RIASEC (직업흥미검사 표준 6유형)
  {
    id: 'riasec-r',
    code: 'RIASEC · R (현실형)',
    category: 'RIASEC',
    riasecKey: 'R',
    prompt: '도구·장비·손기술이나 실제 물리적·실무적 결과물을 직접 다루며 문제를 해결하는 활동이 즐겁다.',
  },
  {
    id: 'riasec-i',
    code: 'RIASEC · I (탐구형)',
    category: 'RIASEC',
    riasecKey: 'I',
    prompt: '현상의 원리를 논리적으로 분석하고, 데이터나 체계적 이론을 통해 가설을 검증하는 과정이 흥미롭다.',
  },
  {
    id: 'riasec-a',
    code: 'RIASEC · A (예술형)',
    category: 'RIASEC',
    riasecKey: 'A',
    prompt: '정해진 틀보다 나만의 아이디어와 표현 방식으로 새로운 콘텐츠나 창작물을 기획·제작하는 것을 선호한다.',
  },
  {
    id: 'riasec-s',
    code: 'RIASEC · S (사회형)',
    category: 'RIASEC',
    riasecKey: 'S',
    prompt: '다른 사람에게 지식을 쉽게 설명하거나 가르치고, 소통하며 성장을 돕는 일에서 큰 보람을 느낀다.',
  },
  {
    id: 'riasec-e',
    code: 'RIASEC · E (진취형)',
    category: 'RIASEC',
    riasecKey: 'E',
    prompt: '목표를 세워 프로젝트나 팀을 주도하고, 설득과 전략을 통해 가시적인 성과를 만들어내는 것을 즐긴다.',
  },
  {
    id: 'riasec-c',
    code: 'RIASEC · C (관습형)',
    category: 'RIASEC',
    riasecKey: 'C',
    prompt: '법령·규칙·매뉴얼에 따라 자료를 정확하게 정리하고 안정적인 행정·운영 체계를 유지하는 일에 강점이 있다.',
  },

  // 2. 진로개발 핵심역량 (커리어넷 기초역량 기준 매핑)
  {
    id: 'comp-theory',
    code: '핵심역량 · 기초 이론',
    category: 'COMPETENCY',
    statKey: 'theory',
    prompt: '관심 분야의 핵심 개념과 기본 원리를 자료 없이도 내 언어로 구조화해 설명할 수 있다.',
  },
  {
    id: 'comp-practice',
    code: '핵심역량 · 실무 숙련',
    category: 'COMPETENCY',
    statKey: 'practice',
    prompt: '배운 지식이나 기술을 적용해 작은 결과물이라도 처음부터 끝까지 직접 완성해 본 경험이 있다.',
  },
  {
    id: 'comp-problem',
    code: '핵심역량 · 문제 해결',
    category: 'COMPETENCY',
    statKey: 'problemSolving',
    prompt: '예상치 못한 오류나 막히는 문제가 생기면 원인을 단계별로 분해하고 가설을 세워 해결한다.',
  },
  {
    id: 'comp-comm',
    code: '핵심역량 · 소통/전달',
    category: 'COMPETENCY',
    statKey: 'communication',
    prompt: '내 생각이나 작업 과정을 상대방 눈높이에 맞춰 전달하고, 피드백을 반영해 개선하는 편이다.',
  },

  // 3. AI 시대 활용 습관 & 의존도 척도 (역채점 포함)
  {
    id: 'ai-dep-copy',
    code: 'AI 활용 · 의존도 진단',
    category: 'AI_HABIT',
    statKey: 'aiLiteracy',
    reverseForStat: true,
    aiDependencyDirection: 'DIRECT',
    prompt: '과제나 업무 중 막히면 스스로 초안을 쓰기보다 AI에게 정답이나 완성본 전체를 바로 받아 그대로 사용한다.',
  },
  {
    id: 'ai-lit-verify',
    code: 'AI 활용 · 주도적 검증',
    category: 'AI_HABIT',
    statKey: 'aiLiteracy',
    reverseForStat: false,
    aiDependencyDirection: 'REVERSE',
    prompt: '내가 먼저 초안이나 해결 가설을 만든 뒤, AI에게는 반례·피드백·검증 힌트만 요청해 사고를 확장한다.',
  },
];

/**
 * 표준 리커트 5점 척도(1~5)를 0~100 정수 점수로 정규화합니다.
 */
export function normalizeLikert(score: LikertScore, reverse = false): number {
  const clamped = Math.min(5, Math.max(1, Math.round(score)));
  const effective = reverse ? 6 - clamped : clamped;
  return Math.round(((effective - 1) / 4) * 100);
}

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

/**
 * [Stage 1] Holland RIASEC 6유형 정규화 점수(0~100) 산출
 */
export function extractRiasecScores(responses: SurveyResponseMap): RiasecScores {
  const sums: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const counts: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const item of STANDARD_SURVEY_ITEMS) {
    if (!item.riasecKey) continue;
    const raw = responses[item.id] ?? 3;
    sums[item.riasecKey] += normalizeLikert(raw);
    counts[item.riasecKey] += 1;
  }

  const result = {} as RiasecScores;
  for (const key of RIASEC_KEYS) {
    result[key] = counts[key] > 0 ? clampInt(sums[key] / counts[key], 0, 100) : 50;
  }
  return result;
}

/**
 * [Stage 2] AI 의존도 정규화 점수(0~100) 산출
 * 높을수록 AI 복붙 의존도가 높음을 의미합니다.
 */
export function computeAiDependencyScore(responses: SurveyResponseMap): number {
  let sum = 0;
  let count = 0;

  for (const item of STANDARD_SURVEY_ITEMS) {
    if (!item.aiDependencyDirection) continue;
    const raw = responses[item.id] ?? 3;
    const reverse = item.aiDependencyDirection === 'REVERSE';
    sum += normalizeLikert(raw, reverse);
    count += 1;
  }

  if (count === 0) return 50;
  return clampInt(sum / count, 0, 100);
}

/**
 * [Stage 3] RIASEC + 핵심역량 리커트 점수를 초기 6대 베이스 스탯(8~45)으로 수치 변환
 * (최대 45로 제한하여 이후 테크트리 LEAF 노드 완료를 통해 100까지 성장하도록 설계)
 */
export function computeBaseStats(
  responses: SurveyResponseMap,
  riasec: RiasecScores
): Stats {
  const rawStatSums: Record<keyof Stats, number> = {
    theory: 0,
    practice: 0,
    problemSolving: 0,
    creativity: 0,
    communication: 0,
    aiLiteracy: 0,
  };
  const rawStatCounts: Record<keyof Stats, number> = {
    theory: 0,
    practice: 0,
    problemSolving: 0,
    creativity: 0,
    communication: 0,
    aiLiteracy: 0,
  };

  for (const item of STANDARD_SURVEY_ITEMS) {
    if (!item.statKey) continue;
    const raw = responses[item.id] ?? 3;
    rawStatSums[item.statKey] += normalizeLikert(raw, Boolean(item.reverseForStat));
    rawStatCounts[item.statKey] += 1;
  }

  const directNormalized = (key: keyof Stats, fallback: number): number =>
    rawStatCounts[key] > 0 ? rawStatSums[key] / rawStatCounts[key] : fallback;

  // 0~100 통합 지수 산출 (직접 역량 문항 70% + RIASEC 전이 가중치 30%)
  const composite100: Record<keyof Stats, number> = {
    theory: directNormalized('theory', 50) * 0.7 + (riasec.I * 0.6 + riasec.C * 0.4) * 0.3,
    practice: directNormalized('practice', 50) * 0.7 + (riasec.R * 0.7 + riasec.E * 0.3) * 0.3,
    problemSolving:
      directNormalized('problemSolving', 50) * 0.7 + (riasec.I * 0.65 + riasec.R * 0.35) * 0.3,
    creativity: riasec.A * 0.65 + riasec.I * 0.2 + riasec.E * 0.15,
    communication:
      directNormalized('communication', 50) * 0.7 + (riasec.S * 0.65 + riasec.E * 0.35) * 0.3,
    aiLiteracy: directNormalized('aiLiteracy', 50) * 0.8 + riasec.I * 0.2,
  };

  // [0, 100] -> [8, 45] 선형 스케일링
  const baseStats = {} as Stats;
  for (const key of STAT_KEYS) {
    baseStats[key] = clampInt(8 + (composite100[key] / 100) * 37, 8, 45);
  }
  return baseStats;
}

/**
 * 표준 진로 설문조사 파이프라인 진입점.
 * 설문 원문 텍스트/메타데이터를 모두 제거하고 순수 수치 Payload만 반환합니다.
 */
export function runCareerSurveyPipeline(
  responses: SurveyResponseMap
): CareerSurveyNumericPayload {
  const riasec = extractRiasecScores(responses);
  const aiDependencyScore = computeAiDependencyScore(responses);
  const baseStats = computeBaseStats(responses, riasec);

  return {
    riasec,
    baseStats,
    aiDependencyScore,
  };
}

/**
 * 두 RIASEC 6차원 수치 벡터 간의 코사인 유사도를 0~100 정수로 계산합니다.
 * 진로 추천 단계에서 문자열 태그가 아닌 순수 수치 벡터 비교에 사용됩니다.
 */
export function scoreCareerMatchByRiasec(
  userRiasec: RiasecScores,
  targetRiasec: RiasecScores
): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const key of RIASEC_KEYS) {
    const a = userRiasec[key];
    const b = targetRiasec[key];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }

  if (normA === 0 || normB === 0) return 0;
  const similarity = dot / (Math.sqrt(normA) * Math.sqrt(normB));
  return clampInt(similarity * 100, 0, 100);
}

/**
 * 상위 N개 Holland 코드 추출 (UI 표시 보조용)
 */
export function getTopRiasecCodes(
  riasec: RiasecScores,
  count = 2
): RiasecKey[] {
  return [...RIASEC_KEYS]
    .sort((a, b) => riasec[b] - riasec[a])
    .slice(0, count);
}

/**
 * AI 의존도 수치(0~100)로부터 표시용 등급 산출 (UI 표시 보조용)
 */
export function deriveAiDependencyGrade(score: number): AIDependencyGrade {
  if (score >= 70) return 'CRITICAL';
  if (score >= 45) return 'HIGH';
  if (score >= 25) return 'MODERATE';
  return 'LOW';
}
