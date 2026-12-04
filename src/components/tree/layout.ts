/**
 * dagre 자동 배치 (기존 layoutTree.ts 계승). 아래→위(BT): 기초 노드가 아래, 직무가 맨 위.
 * 좌표를 JSON 에 적지 않으므로 노드를 늘려도 화면을 다시 그릴 필요가 없다.
 * 배치(구조)와 스타일(상태)을 분리 — 체크할 때마다 배치를 다시 계산하지 않는다.
 */
import dagre from 'dagre';
import type { ViewEdge } from '../../domain/graph';

export const NODE_W = 212;
export const NODE_H = 96;

export function layoutPositions(nodeIds: string[], edges: ViewEdge[]): Map<string, { x: number; y: number }> {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'BT', nodesep: 28, ranksep: 78, marginx: 24, marginy: 24 });
  nodeIds.forEach((id) => g.setNode(id, { width: NODE_W, height: NODE_H }));
  edges.forEach((e) => g.setEdge(e.source, e.target));
  dagre.layout(g);
  return new Map(nodeIds.map((id) => {
    const p = g.node(id);
    return [id, { x: (p?.x ?? 0) - NODE_W / 2, y: (p?.y ?? 0) - NODE_H / 2 }];
  }));
}
