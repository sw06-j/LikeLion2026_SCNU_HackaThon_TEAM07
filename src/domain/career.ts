/**
 * FN-02 진로 분기 — 입력 정규화 → 구체 직무(FIXED) → 모호 키워드(OPEN) → 오타 되묻기 → 추천.
 * 추천은 MVP 규칙 기반: 관심 분야 일치 + 강점 축과 직무 중점 축의 겹침 + 기준까지 남은 차이.
 * (임베딩·코사인 유사도 추천은 이후 단계)
 */
import type { DiagnosisResult } from './diagnosis';
import { computeStates, jobView, type Graph } from './graph';
import { AXIS_IDS, type AxisId, type JobDef, type JobsConfig, type Stats } from './types';

export const normalize = (s: string) =>
  s.normalize('NFKC').toLowerCase().replace(/[\s·\-_/().,~!?'"]/g, '');

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1)
    for (let j = 1; j <= b.length; j += 1)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

export type CareerRoute =
  | { kind: 'FIXED' | 'OPEN'; jobId: string; matched: string }
  | { kind: 'SUGGEST'; jobIds: string[] }
  | { kind: 'RECOMMEND'; reason: 'EMPTY' | 'UNDECIDED' | 'NO_MATCH' };

/** 두 글자 이하 키워드(it, ai, 웹)는 다른 단어에 우연히 섞이기 쉬워 완전히 같을 때만 인정 */
const matches = (text: string, alias: string) => (alias.length <= 2 ? text === alias : text.includes(alias));

export function resolveCareer(input: string, config: JobsConfig): CareerRoute {
  const text = normalize(input);
  if (!text) return { kind: 'RECOMMEND', reason: 'EMPTY' };
  if (config.undecidedKeywords.some((w) => text.includes(normalize(w)))) return { kind: 'RECOMMEND', reason: 'UNDECIDED' };

  const aliases = (mode: JobDef['mode']) =>
    Object.entries(config.jobs)
      .filter(([, job]) => job.mode === mode)
      .flatMap(([jobId, job]) => [job.label, ...job.keywords].map((k) => ({ jobId, alias: normalize(k) })))
      .sort((a, b) => b.alias.length - a.alias.length);

  // 구체 직무가 먼저: "백엔드 개발자"는 모호한 "개발자"보다 앞서 잡혀야 한다. 같은 모드 안에서는 긴 키워드부터
  for (const mode of ['FIXED', 'OPEN'] as const) {
    const hit = aliases(mode).find((a) => matches(text, a.alias));
    if (hit) return { kind: mode, jobId: hit.jobId, matched: hit.alias };
  }
  const near = aliases('FIXED')
    .filter((a) => a.alias.length >= 3 && levenshtein(text, a.alias) <= 2)
    .map((a) => a.jobId);
  if (near.length) return { kind: 'SUGGEST', jobIds: [...new Set(near)] };
  return { kind: 'RECOMMEND', reason: 'NO_MATCH' };
}

export interface Recommendation {
  jobId: string;
  score: number;
  reasons: string[];
  focusAxes: AxisId[];
  startNodes: string[];
}

/** 직무가 상대적으로 중요하게 보는 축 2개 (기준선이 높은 순) */
export const focusAxesOf = (baseline: Stats) => [...AXIS_IDS].sort((a, b) => baseline[b] - baseline[a]).slice(0, 2);

export function recommendCareers(
  diagnosis: DiagnosisResult,
  config: JobsConfig,
  graph: Graph,
  labelOf: (axis: AxisId) => string,
  k = 3
): Recommendation[] {
  const userTop = [...AXIS_IDS].sort((a, b) => diagnosis.stats[b] - diagnosis.stats[a]).slice(0, 2);
  const states = computeStates(graph, new Set());
  const fixed = Object.entries(config.jobs).filter(([, j]) => j.mode === 'FIXED' && j.minBaseline);
  const totalGap = (j: JobDef) => AXIS_IDS.reduce((s, a) => s + Math.max(0, j.minBaseline![a] - diagnosis.stats[a]), 0);
  const gaps = fixed.map(([, j]) => totalGap(j));
  const [minGap, maxGap] = [Math.min(...gaps), Math.max(...gaps)];

  return fixed
    .map(([jobId, job]) => {
      const reasons: string[] = [];
      const interest = diagnosis.interest === null ? 0.5 : diagnosis.interest === job.interest ? 1 : 0;
      if (interest === 1) reasons.push('관심 분야로 고른 분야예요');
      const focusAxes = focusAxesOf(job.minBaseline!);
      const overlap = diagnosis.flat ? [] : focusAxes.filter((a) => userTop.includes(a));
      if (overlap.length) reasons.push(`강점인 ${overlap.map(labelOf).join('·')}을 중요하게 보는 직무예요`);
      const gap = totalGap(job);
      const closeness = maxGap === minGap ? 1 : 1 - (gap - minGap) / (maxGap - minGap);
      if (closeness === 1 && fixed.length > 1) reasons.push('지금 스탯에서 기준까지 남은 차이가 가장 작아요');
      if (!reasons.length) reasons.push(`${focusAxes.map(labelOf).join('·')}을 키우면 가까워지는 직무예요`);

      // 시작 노드: 지금 열 수 있는 노드 중 이 직무의 중점 축을 가장 많이 올리는 것.
      // AI 의존이 큰 편이면 'AI 코딩 도구 바르게 쓰기'를 맨 앞에 둔다
      const view = jobView(graph, job);
      const ranked = [...view.visible]
        .filter((id) => states.get(id) === 'available')
        .sort((x, y) => gain(graph, y, focusAxes) - gain(graph, x, focusAxes));
      const leaning = diagnosis.dependency.level.id === 'LEANING' || diagnosis.dependency.level.id === 'DELEGATING';
      const startNodes = (leaning && view.visible.has('ai-basics') ? ['ai-basics', ...ranked.filter((x) => x !== 'ai-basics')] : ranked).slice(0, 2);

      const score = 0.6 * interest + 0.25 * (overlap.length / 2) + 0.15 * closeness;
      return { jobId, score: Math.round(score * 100) / 100, reasons, focusAxes, startNodes };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

const gain = (graph: Graph, id: string, axes: AxisId[]) =>
  axes.reduce((s, a) => s + (graph.nodes.get(id)?.weight?.[a] ?? 0), 0);
