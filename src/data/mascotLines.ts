/**
 * 마스코트 대사 — 한곳에서 관리한다.
 * 말투 규칙: 짧은 반말(시큰둥하지만 다정하게), 한 줄 25자 안팎. 한 대사 안에서 해요체와 섞지 않는다.
 * 겁주기·잔소리·'AI 쓰지 마' 뉘앙스 금지. 규칙은 mascotLines.test.ts 가 검사한다.
 */
import type { MascotMood } from '../components/Mascot';

/** 로그인 / 회원가입 화면 */
export const AUTH_LINE = {
  login: '왔네. 로그인부터 하자.',
  signup: '처음이지? 아이디만 정하자.',
  loginFailed: '음, 다시 한 번 볼래?',
} as const;

/** 로딩·오류·세션 만료 */
export const STATE_LINE = {
  loading: '잠깐만, 가져오는 중…',
  error: '앗, 다시 해볼까?',
  sessionExpired: '다시 로그인해 줄래?',
} as const;

/** 화면 안내 (문항 수처럼 데이터에 따라 바뀌는 대사) */
export const SCREEN_LINE = {
  riasecIntro: (count: number) => `${count}개야. 정답은 없어.`,
} as const;

/** RIASEC 결과: 서버가 warning(응답이 고르게 분포 등)을 주면 thinking, 아니면 happy */
export function riasecResultLine(hollandCode: string, warning: string | null | undefined): { mood: MascotMood; message: string } {
  return warning
    ? { mood: 'thinking', message: '아직 잘 모르겠지? 천천히 보자.' }
    : { mood: 'happy', message: `${hollandCode} 쪽이 끌리나 보네.` };
}
