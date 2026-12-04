import { AXIS_IDS, type AxisDef, type AxisId, type AxisWeights, type Band, type Stats } from './types';

export const fillStats = (value = 0): Stats =>
  Object.fromEntries(AXIS_IDS.map((id) => [id, value])) as Stats;

export const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v));

/** 기본 스탯 + 가중치 목록 합산. 축 키는 AXIS_IDS 로만 돈다 — JSON 에 오타 키가 있어도 합산에 섞이지 않는다 */
export function addWeights(base: Stats, weights: (AxisWeights | undefined)[]): Stats {
  const out = { ...base };
  for (const w of weights) {
    if (!w) continue;
    for (const axis of AXIS_IDS) out[axis] += w[axis] ?? 0;
  }
  for (const axis of AXIS_IDS) out[axis] = clamp(Math.round(out[axis]));
  return out;
}

export const meanOf = (s: Stats) => Math.round(AXIS_IDS.reduce((sum, a) => sum + s[a], 0) / AXIS_IDS.length);

/** 균형 지수 0~1 = 가장 낮은 축 / 가장 높은 축 */
export function balanceIndex(s: Stats): number {
  const values = AXIS_IDS.map((a) => s[a]);
  const max = Math.max(...values);
  return max <= 0 ? 0 : Math.round((Math.min(...values) / max) * 100) / 100;
}

export const meetsBaseline = (s: Stats, baseline: Stats) => AXIS_IDS.every((a) => s[a] >= baseline[a]);

export function bandOf(diff: number, nearRange: number): Band {
  if (diff >= nearRange) return 'above';
  if (diff <= -nearRange) return 'below';
  return 'near';
}

export interface AxisRow {
  axis: AxisId;
  label: string;
  short: string;
  current: number;
  reference: number;
  diff: number;
  band: Band;
  reading: string;
}

/** 표와 레이더가 같은 행 데이터를 쓴다 — 둘이 다른 숫자를 보여 줄 수 없게 */
export function compareRows(axes: AxisDef[], current: Stats, reference: Stats, nearRange: number): AxisRow[] {
  return axes.map((def) => {
    const diff = current[def.id] - reference[def.id];
    const band = bandOf(diff, nearRange);
    return {
      axis: def.id,
      label: def.label,
      short: def.short,
      current: current[def.id],
      reference: reference[def.id],
      diff,
      band,
      reading: def.reading[band],
    };
  });
}

export function deficits(s: Stats, baseline: Stats) {
  return AXIS_IDS.map((axis) => ({ axis, gap: Math.max(0, baseline[axis] - s[axis]) }))
    .filter((d) => d.gap > 0)
    .sort((a, b) => b.gap - a.gap);
}

/** 한글 조사: 받침 있으면 first(이/은/을), 없으면 second(가/는/를) */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 ? withFinal : withoutFinal;
  return withoutFinal; // 영문·숫자로 끝나는 라벨은 발음을 알 수 없어 받침 없음으로 둔다
}

/** '(으)로': 받침이 없거나 ㄹ 받침이면 '로', 그 외 '으로' */
export function josaRo(word: string): string {
  const code = word.trim().slice(-1).charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    const final = (code - 0xac00) % 28;
    return final === 0 || final === 8 ? '로' : '으로';
  }
  return '로';
}
