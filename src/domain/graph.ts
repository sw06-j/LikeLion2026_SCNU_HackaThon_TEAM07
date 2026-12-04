/**
 * FN-03 테크트리 해금 — DAG 위에서의 계산. 저장하는 것은 checked(사용자가 끝냈다고 표시한 skill) 하나뿐이고,
 * 열림·도달·간선 강조는 매번 여기서 다시 계산한다(따로 들고 있으면 해제할 때 어긋난다).
 *
 * 재귀 전파 = 위상 정렬 순서로 한 번 훑기. 선수 노드가 항상 먼저 평가되므로
 *   skill 체크 → milestone 자동 도달 → 다음 skill 열림 → job 자동 도달 이 한 번에 끝나고,
 *   각 노드는 정확히 한 번만 평가된다(중복 갱신 없음). 순환이 있으면 위상 정렬이 실패해 바로 드러난다.
 */
import { evaluate, explain, minimalPaths, refs, unlockConditionOf } from './conditions';
import type { Condition, JobDef, TreeNodeDef } from './types';

export type NodeState = 'locked' | 'available' | 'checked' | 'reached';

export interface Graph {
  nodes: Map<string, TreeNodeDef>;
  /** 선수 → 후속 순서 */
  order: string[];
  conditionOf: Map<string, Condition | undefined>;
  /** 이 노드를 조건으로 쓰는 노드들 */
  dependents: Map<string, string[]>;
}

export function topoSort(nodes: TreeNodeDef[]): { order: string[]; cycle: string[] } {
  const ids = new Set(nodes.map((n) => n.id));
  const indeg = new Map<string, number>();
  const out = new Map<string, string[]>();
  for (const n of nodes) {
    indeg.set(n.id, indeg.get(n.id) ?? 0);
    for (const dep of refs(unlockConditionOf(n))) {
      if (!ids.has(dep)) continue; // 없는 참조는 validate 가 따로 보고한다
      indeg.set(n.id, (indeg.get(n.id) ?? 0) + 1);
      out.set(dep, [...(out.get(dep) ?? []), n.id]);
    }
  }
  const queue = nodes.filter((n) => indeg.get(n.id) === 0).map((n) => n.id);
  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of out.get(id) ?? []) {
      indeg.set(next, indeg.get(next)! - 1);
      if (indeg.get(next) === 0) queue.push(next);
    }
  }
  const placed = new Set(order);
  return { order, cycle: nodes.map((n) => n.id).filter((id) => !placed.has(id)) };
}

export function buildGraph(defs: TreeNodeDef[]): Graph {
  const { order, cycle } = topoSort(defs);
  if (cycle.length) throw new Error(`테크트리에 순환 참조가 있어요: ${cycle.join(', ')}`);
  const nodes = new Map(defs.map((n) => [n.id, n]));
  const conditionOf = new Map(defs.map((n) => [n.id, unlockConditionOf(n)]));
  const dependents = new Map<string, string[]>();
  for (const n of defs)
    for (const dep of refs(conditionOf.get(n.id))) dependents.set(dep, [...(dependents.get(dep) ?? []), n.id]);
  return { nodes, order, conditionOf, dependents };
}

const isAuto = (node: TreeNodeDef | undefined) => node?.kind === 'milestone' || node?.kind === 'job';

export function computeStates(graph: Graph, checked: ReadonlySet<string>): Map<string, NodeState> {
  const done = new Set<string>();
  const states = new Map<string, NodeState>();
  for (const id of graph.order) {
    const node = graph.nodes.get(id)!;
    const open = evaluate(graph.conditionOf.get(id), (x) => done.has(x));
    if (isAuto(node)) {
      states.set(id, open ? 'reached' : 'locked');
      if (open) done.add(id);
    } else if (open && checked.has(id)) {
      states.set(id, 'checked');
      done.add(id);
    } else {
      // checked 인데 조건이 깨졌다면(데이터가 바뀐 경우 등) 완료로 치지 않는다 → 불변식 '완료 ⇒ 조건 충족'
      states.set(id, open ? 'available' : 'locked');
    }
  }
  return states;
}

export const isDoneState = (s: NodeState | undefined) => s === 'checked' || s === 'reached';

/** 화면용: 노드를 연 조합(OR 이 있을 때 의미가 있다) */
export function unlockedBy(graph: Graph, states: Map<string, NodeState>, id: string): string[] | null {
  return explain(graph.conditionOf.get(id), (x) => isDoneState(states.get(x)));
}

/** 해제하면 같이 풀리는 노드(조건이 깨지는 완료 노드). 순서대로 반복해 안정될 때까지 */
export function cascadeOnUncheck(graph: Graph, checked: ReadonlySet<string>, id: string): string[] {
  const next = new Set(checked);
  next.delete(id);
  const states = computeStates(graph, next);
  return graph.order.filter((x) => next.has(x) && states.get(x) !== 'checked');
}

export type ToggleResult =
  | { ok: true; next: Set<string>; removed: string[] }
  | { ok: false; reason: 'LOCKED' | 'AUTO' | 'UNKNOWN'; missing: string[] };

export function toggleNode(graph: Graph, checked: ReadonlySet<string>, id: string): ToggleResult {
  const node = graph.nodes.get(id);
  if (!node) return { ok: false, reason: 'UNKNOWN', missing: [] };
  if (isAuto(node)) return { ok: false, reason: 'AUTO', missing: missingFor(graph, checked, id) };
  if (checked.has(id)) {
    const cascade = cascadeOnUncheck(graph, checked, id);
    const next = new Set(checked);
    next.delete(id);
    cascade.forEach((x) => next.delete(x));
    return { ok: true, next, removed: [id, ...cascade] };
  }
  const states = computeStates(graph, checked);
  if (states.get(id) === 'locked') return { ok: false, reason: 'LOCKED', missing: missingFor(graph, checked, id) };
  return { ok: true, next: new Set([...checked, id]), removed: [] };
}

/**
 * 잠긴 노드를 열려면 먼저 끝내야 할 skill 들(위상 순서). OR 은 남은 개수가 가장 적은 갈래.
 * milestone/job 은 자동이므로 목록에서 뺀다.
 */
export function missingFor(graph: Graph, checked: ReadonlySet<string>, id: string): string[] {
  const states = computeStates(graph, checked);
  const done = (x: string) => isDoneState(states.get(x));
  const paths = minimalPaths(graph.conditionOf.get(id), (x) => (done(x) ? undefined : graph.conditionOf.get(x)));
  const remaining = paths
    .map((p) => [...p].filter((x) => !done(x) && graph.nodes.get(x)?.kind === 'skill'))
    .sort((a, b) => a.length - b.length)[0] ?? [];
  const set = new Set(remaining);
  return graph.order.filter((x) => set.has(x));
}

/* ── 화면에 그릴 범위(view) ─────────────────────────────────── */

export interface TreeView {
  visible: Set<string>;
  /** 직무 조건을 채우는 최소 경로들에 드는 노드 */
  required: Set<string>;
  /** 필수는 아니지만 jobs.json recommended 로 함께 보여 주는 노드 */
  recommended: Set<string>;
  roots: string[];
}

/** FIXED: 루트 직무의 최소 경로 합집합 + 추천 노드(이미 화면에 있는 것에서 가장 적게 더하는 경로) */
export function jobView(graph: Graph, job: JobDef): TreeView {
  if (!job.root) throw new Error(`${job.id}: FIXED 직무에는 root 가 필요해요`);
  const expand = (x: string) => graph.conditionOf.get(x);
  const alts = minimalPaths(graph.conditionOf.get(job.root), expand);
  const required = new Set(alts.flatMap((s) => [...s]));
  const visible = new Set([...required, job.root]);
  for (const rec of job.recommended ?? []) {
    const cheapest = minimalPaths(rec, expand).sort(
      (a, b) => [...a].filter((x) => !visible.has(x)).length - [...b].filter((x) => !visible.has(x)).length
    )[0];
    cheapest?.forEach((x) => visible.add(x));
  }
  const recommended = new Set([...visible].filter((x) => !required.has(x) && x !== job.root));
  return { visible, required, recommended, roots: [job.root] };
}

/** OPEN: 후보 직무들의 view 합집합. 루트를 하나로 고정하지 않는다 */
export function careerView(graph: Graph, jobs: Record<string, JobDef>, jobId: string): TreeView {
  const job = jobs[jobId];
  if (job.mode === 'FIXED') return jobView(graph, job);
  const views = (job.targets ?? []).map((t) => jobView(graph, jobs[t]));
  const union = (pick: (v: TreeView) => Set<string>) => new Set(views.flatMap((v) => [...pick(v)]));
  const required = union((v) => v.required);
  return {
    visible: union((v) => v.visible),
    required,
    recommended: new Set([...union((v) => v.recommended)].filter((x) => !required.has(x))),
    roots: views.flatMap((v) => v.roots),
  };
}

export interface ViewEdge {
  id: string;
  source: string;
  target: string;
  /** required: AND 조건 / alternative: OR 갈래 중 하나 */
  kind: 'required' | 'alternative';
}

/** 간선은 JSON 에 따로 적지 않고 조건식에서 만든다 — 조건과 화면의 선이 어긋날 수 없다 */
export function deriveEdges(graph: Graph, visible: ReadonlySet<string>): ViewEdge[] {
  const edges: ViewEdge[] = [];
  const walk = (cond: Condition | undefined, target: string, inAny: boolean) => {
    if (cond === undefined) return;
    if (typeof cond === 'string') {
      if (visible.has(cond))
        edges.push({ id: `${cond}->${target}`, source: cond, target, kind: inAny ? 'alternative' : 'required' });
      return;
    }
    if ('all' in cond) cond.all.forEach((c) => walk(c, target, inAny));
    else cond.any.forEach((c) => walk(c, target, true));
  };
  for (const id of graph.order) if (visible.has(id)) walk(graph.conditionOf.get(id), id, false);
  const seen = new Set<string>();
  return edges.filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)));
}

/** 탐색형 근접도 0~1. 완료=1, 미완료 노드는 선수 진행도의 절반, AND=평균, OR=최댓값 */
export function progressOf(graph: Graph, cond: Condition | undefined, states: Map<string, NodeState>): number {
  if (cond === undefined) return 1;
  if (typeof cond === 'string') {
    if (isDoneState(states.get(cond))) return 1;
    const inner = graph.conditionOf.get(cond);
    return inner === undefined ? 0 : 0.5 * progressOf(graph, inner, states);
  }
  if ('all' in cond) return cond.all.reduce((s, c) => s + progressOf(graph, c, states), 0) / cond.all.length;
  return Math.max(...cond.any.map((c) => progressOf(graph, c, states)));
}

/** 목록 보기용 단계: 화면에 보이는 선수 중 가장 깊은 것 + 1 */
export function depthMap(graph: Graph, visible: ReadonlySet<string>): Map<string, number> {
  const depth = new Map<string, number>();
  for (const id of graph.order) {
    if (!visible.has(id)) continue;
    const deps = refs(graph.conditionOf.get(id)).filter((d) => visible.has(d));
    depth.set(id, deps.length ? Math.max(...deps.map((d) => depth.get(d) ?? 0)) + 1 : 0);
  }
  return depth;
}

/** 토글 전후 비교 → "새로 열림", "도달" 알림용 */
export function diffStates(before: Map<string, NodeState>, after: Map<string, NodeState>) {
  const opened: string[] = [];
  const reached: string[] = [];
  for (const [id, s] of after) {
    const prev = before.get(id);
    if (s === 'available' && prev === 'locked') opened.push(id);
    if (s === 'reached' && prev !== 'reached') reached.push(id);
  }
  return { opened, reached };
}
