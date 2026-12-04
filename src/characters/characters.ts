/**
 * 학습 캐릭터 3종. 게임감보다 '어떤 태도를 강조하는 동료인지'를 전달하는 용도.
 * emphasizeAxes 는 이 브랜치의 6대 역량 StatKey(types/career.ts)를 쓴다.
 */
import { STAT_KEYS, STAT_LABELS, type StatKey } from '../types/career';
import mascotCat from '../assets/mascot/cat-default.png';

export type AnimStyle = 'float' | 'sway' | 'steady';

export interface CharacterDef {
  id: string;
  name: string;
  subtitle: string;
  role: string;
  accentColor: string;
  imageUrl: string;
  hint: string;
  emphasizeAxes: StatKey[];
  animStyle: AnimStyle;
  /** true 면 imageUrl 대신 <Mascot /> 로 그린다 (고양이는 마스코트 한 마리로 통일) */
  mascot?: boolean;
}

const base = import.meta.env?.BASE_URL ?? '/';

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'cat',
    name: '냥이',
    subtitle: '호기심 탐험가',
    role: '먼저 만들어 보고 왜 되는지 파고드는 동료',
    accentColor: '#f59e0b',
    imageUrl: mascotCat, // 그림은 <Mascot /> 가 그린다. 이 값은 대체용
    hint: '일단 직접 만들어 보고, 막힌 곳만 AI에 물어봐요.',
    emphasizeAxes: ['practice', 'creativity'],
    animStyle: 'float', // 떠 있는 움직임은 Mascot 의 mascot-float 가 맡는다
    mascot: true,
  },
  {
    id: 'tree',
    name: '나무',
    subtitle: '뿌리 깊은 설계자',
    role: '원리와 구조부터 단단히 세우는 동료',
    accentColor: '#22c55e',
    imageUrl: `${base}characters/tree.svg`,
    hint: '만들기 전에 5분 설계, 설명할 수 있을 때 다음으로.',
    emphasizeAxes: ['theory', 'problemSolving'],
    animStyle: 'sway',
  },
  {
    id: 'sheep',
    name: '양이',
    subtitle: '차분한 검증가',
    role: 'AI 답을 한 번 더 확인하고 설명하는 동료',
    accentColor: '#38bdf8',
    imageUrl: `${base}characters/sheep.svg`,
    hint: '받은 답은 쓰기 전에 한 줄씩 설명해 봐요.',
    emphasizeAxes: ['aiLiteracy', 'communication'],
    animStyle: 'steady',
  },
];

export const DEFAULT_CHARACTER_ID = 'cat';
export const CHARACTER_STORAGE_KEY = 'skilltree_character_id';

export const characterById = (id: string) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];

/** 저장값 복원용: 모르는 값·빈 값이면 기본 캐릭터 */
export const sanitizeCharacterId = (value: unknown): string =>
  typeof value === 'string' && CHARACTERS.some((c) => c.id === value) ? value : DEFAULT_CHARACTER_ID;

/** 받침 유무로 조사 고르기 (영문·숫자로 끝나면 받침 없음으로 본다) */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  const code = word.trim().slice(-1).charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 ? withFinal : withoutFinal;
  return withoutFinal;
}

/**
 * 현재 역량과 목표 기준의 차이(current - required)로 가장 강한 축·가장 약한 축을 고른다.
 * 레이더 모달의 '보완 TOP 2'(getLackingStats)와 같은 기준(목표 대비 차이)이다.
 */
export function strongestAndWeakest(
  current: Record<StatKey, number>,
  required: Record<StatKey, number>
): { strongest: StatKey; weakest: StatKey } {
  const gap = (k: StatKey) => current[k] - required[k];
  const sorted = [...STAT_KEYS].sort((a, b) => gap(b) - gap(a));
  return { strongest: sorted[0], weakest: sorted[sorted.length - 1] };
}

/** 캐릭터가 강조하는 축과 사용자의 실제 강점·약점을 비교한 짧은 코멘트 */
export function characterComment(
  c: CharacterDef,
  strongest: StatKey,
  weakest: StatKey,
  label: (a: StatKey) => string = (a) => STAT_LABELS[a]
): string {
  const [w, s, e] = [label(weakest), label(strongest), c.emphasizeAxes.map(label).join('·')];
  if (c.emphasizeAxes.includes(weakest)) return `${c.name}는 ${w}${josa(w, '을', '를')} 함께 키우는 동료예요. 지금 가장 낮은 축이라 잘 맞아요.`;
  if (c.emphasizeAxes.includes(strongest)) return `${s}${josa(s, '은', '는')} 이미 강점이에요. ${c.name}와 함께라면 더 키우되, 가장 낮은 ${w}도 챙겨 보세요.`;
  return `${c.name}는 ${e}${josa(e, '을', '를')} 강조해요. 내 약점 ${w}${josa(w, '은', '는')} 따로 챙겨 보세요.`;
}
