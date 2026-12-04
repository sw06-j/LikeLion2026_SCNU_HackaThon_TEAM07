/**
 * 조건 평가부 — 그래프·화면을 모른다. "이 노드가 완료됐는가"만 함수로 받는다.
 * 나중에 { atLeast: 2, of: [...] } 같은 연산자를 넣을 때 이 파일만 고치면 된다.
 */
import type { Condition, TreeNodeDef } from './types';

export type IsDone = (id: string) => boolean;

/** 노드의 requires(AND 목록) + conditions(식)를 하나의 식으로 합친다 */
export function unlockConditionOf(node: Pick<TreeNodeDef, 'requires' | 'conditions'>): Condition | undefined {
  const parts: Condition[] = [...(node.requires ?? []), ...(node.conditions ? [node.conditions] : [])];
  if (parts.length === 0) return undefined;
  return parts.length === 1 ? parts[0] : { all: parts };
}

export function evaluate(cond: Condition | undefined, isDone: IsDone): boolean {
  if (cond === undefined) return true;
  if (typeof cond === 'string') return isDone(cond);
  if ('all' in cond) return cond.all.every((c) => evaluate(c, isDone));
  return cond.any.some((c) => evaluate(c, isDone));
}

/** 식이 참조하는 노드 ID (중복 제거) */
export function refs(cond: Condition | undefined): string[] {
  if (cond === undefined) return [];
  if (typeof cond === 'string') return [cond];
  const children = 'all' in cond ? cond.all : cond.any;
  return [...new Set(children.flatMap(refs))];
}

/** OR(any)가 하나라도 들어 있는지 — "어떤 조합으로 열렸는지"를 보여 줄 가치가 있는지 */
export function hasAlternative(cond: Condition | undefined): boolean {
  if (cond === undefined || typeof cond === 'string') return false;
  if ('any' in cond) return true;
  return cond.all.some(hasAlternative);
}

/**
 * 조건을 실제로 만족시킨 노드 집합. 만족하지 않으면 null.
 * OR 은 만족한 갈래 중 노드 수가 가장 적은 것을 고른다 → "JS + HTML로 열림" 같은 짧은 설명용.
 */
export function explain(cond: Condition | undefined, isDone: IsDone): string[] | null {
  if (cond === undefined) return [];
  if (typeof cond === 'string') return isDone(cond) ? [cond] : null;
  if ('all' in cond) {
    const parts = cond.all.map((c) => explain(c, isDone));
    return parts.some((p) => p === null) ? null : [...new Set(parts.flat() as string[])];
  }
  const ok = cond.any.map((c) => explain(c, isDone)).filter((p): p is string[] => p !== null);
  if (!ok.length) return null;
  return ok.sort((a, b) => a.length - b.length)[0];
}

/** 사람이 읽는 조건식: "JS + (HTML 또는 CSS)" */
export function describe(cond: Condition | undefined, labelOf: (id: string) => string, nested = false): string {
  if (cond === undefined) return '조건 없음';
  if (typeof cond === 'string') return labelOf(cond);
  if ('all' in cond) {
    const text = cond.all.map((c) => describe(c, labelOf, true)).join(' + ');
    return nested && cond.all.length > 1 ? `(${text})` : text;
  }
  const text = cond.any.map((c) => describe(c, labelOf, true)).join(' 또는 ');
  return nested && cond.any.length > 1 ? `(${text})` : text;
}

/** OR 마다 갈래가 생기는 '최소 경로'들 (각 경로 = 끝내야 하는 노드 집합). 다른 경로를 포함하는 우회 경로는 버린다 */
export function minimalPaths(cond: Condition | undefined, expand: (id: string) => Condition | undefined): Set<string>[] {
  const minimal = (sets: Set<string>[]) => {
    const uniq = sets.filter((s, i) => sets.findIndex((t) => t.size === s.size && [...s].every((x) => t.has(x))) === i);
    return uniq.filter((s) => !uniq.some((t) => t !== s && t.size < s.size && [...t].every((x) => s.has(x))));
  };
  const product = (groups: Set<string>[][]) =>
    groups.reduce<Set<string>[]>(
      (acc, alts) => minimal(acc.flatMap((a) => alts.map((b) => new Set([...a, ...b])))),
      [new Set<string>()]
    );
  const walk = (c: Condition | undefined, seen: Set<string>): Set<string>[] => {
    if (c === undefined) return [new Set()];
    if (typeof c === 'string') {
      if (seen.has(c)) return [new Set([c])]; // 순환 방어 (그래프 검증에서 따로 잡는다)
      const next = new Set(seen).add(c);
      return walk(expand(c), next).map((s) => new Set([...s, c]));
    }
    if ('all' in c) return product(c.all.map((x) => walk(x, seen)));
    return minimal(c.any.flatMap((x) => walk(x, seen)));
  };
  return walk(cond, new Set());
}
