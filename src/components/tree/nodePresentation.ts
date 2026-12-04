/** 캔버스·목록 보기가 같은 문구를 쓰도록 노드 표시 정보를 한곳에서 만든다 */
import { GRAPH, axisLabel, nodeLabel } from '../../data';
import { hasAlternative } from '../../domain/conditions';
import { missingFor, unlockedBy, type NodeState } from '../../domain/graph';
import { josaRo } from '../../domain/stats';

export function nodeSubtitle(id: string, states: Map<string, NodeState>, checked: ReadonlySet<string>): string {
  const state = states.get(id) ?? 'locked';
  const node = GRAPH.nodes.get(id);
  const cond = GRAPH.conditionOf.get(id);
  if (state === 'locked') {
    const missing = missingFor(GRAPH, checked, id);
    if (!missing.length) return '잠김';
    return `먼저: ${nodeLabel(missing[0])}${missing.length > 1 ? ` 외 ${missing.length - 1}개` : ''}`;
  }
  const by = unlockedBy(GRAPH, states, id);
  const comboText = by && hasAlternative(cond) ? by.map(nodeLabel).join(' + ') : null;
  const combo = comboText ? `${comboText}${josaRo(comboText)} 열림` : null;
  if (state === 'available') return combo ?? '열림 · 학습 가능';
  if (state === 'checked') return combo ? `완료 · ${combo}` : '완료 · 가이드 다시 보기';
  return node?.kind === 'job' ? (combo ? `도달 · ${combo}` : '직무 노드 도달') : '자동으로 켜짐';
}

export const nodeAxisLabel = (id: string) => {
  const axis = GRAPH.nodes.get(id)?.axis;
  return axis ? axisLabel(axis) : undefined;
};
