/**
 * FN-01 자가진단 점수 산출 — 순수 함수.
 * 응답 → (문항-축 가중치 합산) → 축별 스탯 + AI 의존도 등급 + 요약 문구.
 * 같은 함수가 검증 테스트(verification.json)에도 그대로 쓰인다 → 두 측정이 같은 척도가 된다.
 */
import { addWeights, fillStats, josa } from './stats';
import {
  AXIS_IDS,
  type Answers,
  type AxisDef,
  type AxisId,
  type DependencyLevel,
  type DiagnosisConfig,
  type Stats,
  type SurveyQuestion,
} from './types';

export interface SurveyMax {
  axes: Stats;
  dependency: number;
}

/** 축별 최고점은 JSON 에서 계산한다 — 문항·가중치를 바꿔도 코드를 고칠 필요가 없다 */
export function surveyMax(questions: SurveyQuestion[]): SurveyMax {
  const axes = fillStats(0);
  let dependency = 0;
  for (const q of questions) {
    for (const axis of AXIS_IDS) axes[axis] += Math.max(0, ...q.options.map((o) => o.weight?.[axis] ?? 0));
    dependency += Math.max(0, ...q.options.map((o) => o.dependency ?? 0));
  }
  return { axes, dependency };
}

export interface Evidence {
  questionId: string;
  step: string;
  label: string;
  points: number;
}

export interface DependencyResult {
  /** 0~100, 높을수록 판단을 AI에 맡기는 비중이 큼 */
  score: number;
  level: DependencyLevel;
  /** 의존 점수를 만든 응답 (큰 순) */
  evidence: Evidence[];
  nonUser: boolean;
}

export interface DiagnosisResult {
  stats: Stats;
  dependency: DependencyResult;
  interest: string | null;
  strongest: AxisId;
  weakest: AxisId;
  /** 가장 높은 축과 낮은 축의 차이가 작아 '두드러진 축 없음'으로 볼지 */
  flat: boolean;
  summary: string;
  answered: number;
  total: number;
}

export function dependencyLevelOf(score: number, levels: DependencyLevel[]): DependencyLevel {
  const sorted = [...levels].sort((a, b) => a.max - b.max);
  return sorted.find((l) => score <= l.max) ?? sorted[sorted.length - 1];
}

const FLAT_RANGE = 4;

export function scoreAnswers(
  questions: SurveyQuestion[],
  answers: Answers,
  scoring: DiagnosisConfig['scoring'],
  levels: DependencyLevel[]
) {
  const max = surveyMax(questions);
  const picked = questions
    .map((q) => ({ q, o: q.options.find((o) => o.id === answers[q.id]) }))
    .filter((x): x is { q: SurveyQuestion; o: NonNullable<typeof x.o> } => Boolean(x.o));

  const earned = addWeights(fillStats(0), picked.map((p) => p.o.weight));
  const stats = fillStats(0);
  for (const axis of AXIS_IDS) {
    const ratio = max.axes[axis] ? Math.min(1, earned[axis] / max.axes[axis]) : 0;
    stats[axis] = Math.round(scoring.floor + (scoring.cap - scoring.floor) * ratio);
  }

  const dependencyPoints = picked.reduce((s, p) => s + (p.o.dependency ?? 0), 0);
  const score = max.dependency ? Math.round((100 * dependencyPoints) / max.dependency) : 0;
  const evidence = picked
    .filter((p) => (p.o.dependency ?? 0) > 0)
    .map((p) => ({ questionId: p.q.id, step: p.q.step, label: p.o.label, points: p.o.dependency ?? 0 }))
    .sort((a, b) => b.points - a.points);

  return {
    stats,
    dependency: {
      score,
      level: dependencyLevelOf(score, levels),
      evidence,
      nonUser: picked.some((p) => p.o.tags?.includes('NON_USER')),
    } satisfies DependencyResult,
    interest: picked.map((p) => p.o.interest).find(Boolean) ?? null,
    answered: picked.length,
    total: questions.length,
  };
}

export function diagnose(config: DiagnosisConfig, axes: AxisDef[], answers: Answers): DiagnosisResult {
  const scored = scoreAnswers(config.questions, answers, config.scoring, config.dependencyLevels);
  const { stats } = scored;
  // 동점이면 axes.json 순서상 앞의 축
  const strongest = AXIS_IDS.reduce((best, a) => (stats[a] > stats[best] ? a : best), AXIS_IDS[0]);
  const weakest = AXIS_IDS.reduce((low, a) => (stats[a] < stats[low] ? a : low), AXIS_IDS[0]);
  const flat = stats[strongest] - stats[weakest] < FLAT_RANGE;
  const label = (id: AxisId) => axes.find((a) => a.id === id)?.label ?? id;

  const shape = flat
    ? '축 사이 차이가 크지 않아요.'
    : `${label(strongest)}${josa(label(strongest), '이', '가')} 가장 높고, ${label(weakest)}${josa(label(weakest), '이', '가')} 가장 낮아요.`;
  const summary = `${shape} AI 사용 방식은 '${scored.dependency.level.label}'이에요. ${scored.dependency.level.summary}`;

  return { ...scored, strongest, weakest, flat, summary };
}
