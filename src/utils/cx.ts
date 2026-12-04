/** className 합치기 (falsy 값은 버림). 작은 유틸이라 ui/primitives 는 가져오지 않고 직접 둔다 */
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
