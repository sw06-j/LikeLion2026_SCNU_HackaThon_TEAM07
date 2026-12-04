/**
 * 마스코트 대사 — 한곳에서 관리한다.
 * 말투 규칙: 짧은 반말(시큰둥하지만 다정하게), 한 줄 25자 안팎. 한 대사 안에서 해요체와 섞지 않는다.
 * 겁주기·잔소리·'AI 쓰지 마' 뉘앙스 금지. 규칙은 mascotLines.test.ts 가 검사한다.
 */

/** 로딩·오류·세션 만료 */
export const STATE_LINE = {
  loading: '잠깐만, 가져오는 중…',
  error: '앗, 다시 해볼까?',
  sessionExpired: '다시 로그인해 줄래?',
} as const;
