/**
 * 테크트리 그래프 보기 (기존 TechTreeCanvas 계승, React Flow + dagre).
 * 바뀐 점: 배치는 구조가 바뀔 때만 계산, 간선은 '열린 조합'이면 강조·OR 갈래는 점선, 좁은 화면에서 미니맵 숨김.
 */
import { useEffect, useMemo } from 'react';
import { Background, BackgroundVariant, Controls, MarkerType, MiniMap, ReactFlow, ReactFlowProvider, useReactFlow, type Edge, type Node } from '@xyflow/react';
import { GRAPH } from '../../data';
import { unlockedBy, isDoneState, type NodeState, type TreeView, type ViewEdge } from '../../domain/graph';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { layoutPositions } from './layout';
import { nodeAxisLabel, nodeSubtitle } from './nodePresentation';
import { SkillTreeNode, type SkillNodeData } from './SkillTreeNode';

const nodeTypes = { skill: SkillTreeNode };

export interface TechTreeCanvasProps {
  view: TreeView;
  edges: ViewEdge[];
  states: Map<string, NodeState>;
  checked: ReadonlySet<string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

function Inner({ view, edges, states, checked, selectedId, onSelect, onToggle }: TechTreeCanvasProps) {
  const desktop = useIsDesktop();
  const { fitView } = useReactFlow();
  const ids = useMemo(() => GRAPH.order.filter((id) => view.visible.has(id)), [view]);
  const positions = useMemo(() => layoutPositions(ids, edges), [ids, edges]);

  const nodes: Node<SkillNodeData>[] = useMemo(
    () =>
      ids.map((id) => {
        const def = GRAPH.nodes.get(id)!;
        return {
          id,
          type: 'skill',
          position: positions.get(id)!,
          data: {
            nodeId: id,
            label: def.label,
            kind: def.kind,
            state: states.get(id) ?? 'locked',
            axisLabel: nodeAxisLabel(id),
            subtitle: nodeSubtitle(id, states, checked),
            recommended: view.recommended.has(id),
            selected: id === selectedId,
            onSelect,
            onToggle,
          },
        };
      }),
    [ids, positions, states, checked, view, selectedId, onSelect, onToggle]
  );

  const flowEdges: Edge[] = useMemo(
    () =>
      edges.map((e) => {
        const sourceDone = isDoneState(states.get(e.source));
        const targetOpen = (states.get(e.target) ?? 'locked') !== 'locked';
        const onPath = targetOpen && (unlockedBy(GRAPH, states, e.target) ?? []).includes(e.source);
        const color = onPath ? (GRAPH.nodes.get(e.target)?.kind === 'skill' ? '#22d3ee' : '#fbbf24') : sourceDone ? '#0e7490' : '#334155';
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'smoothstep',
          style: { stroke: color, strokeWidth: onPath ? 2.5 : 1.5, strokeDasharray: e.kind === 'alternative' ? '6 4' : undefined },
          markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color },
          zIndex: onPath ? 1 : 0,
        };
      }),
    [edges, states]
  );

  useEffect(() => {
    const t = setTimeout(() => fitView({ padding: 0.12, minZoom: desktop ? 0.45 : 0.6, duration: 0 }), 30);
    return () => clearTimeout(t);
  }, [view, fitView, desktop]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={flowEdges}
      nodeTypes={nodeTypes}
      fitView
      fitViewOptions={{ padding: 0.12, minZoom: desktop ? 0.45 : 0.6 }}
      minZoom={0.3}
      maxZoom={1.4}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      elementsSelectable={false}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1.2} color="#1e293b" />
      <Controls showInteractive={false} position="top-right" />
      {desktop && <MiniMap pannable zoomable position="bottom-right" nodeColor={(n) => miniColor((n.data as SkillNodeData).state)} maskColor="rgba(2, 6, 23, 0.72)" />}
    </ReactFlow>
  );
}

const miniColor = (s: NodeState) => (s === 'checked' ? '#22d3ee' : s === 'reached' ? '#fbbf24' : s === 'available' ? '#0e7490' : '#334155');

export function TechTreeCanvas(props: TechTreeCanvasProps) {
  return (
    <ReactFlowProvider>
      <Inner {...props} />
    </ReactFlowProvider>
  );
}

export function TreeLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
      <li className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm border border-slate-600 bg-slate-800" aria-hidden />잠김</li>
      <li className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm border border-cyan-400 bg-slate-900 shadow-[0_0_6px_#22d3ee]" aria-hidden />열림</li>
      <li className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" aria-hidden />완료</li>
      <li className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-amber-400" aria-hidden />자동 도달</li>
      <li className="flex items-center gap-1"><span className="w-4 border-t-2 border-dashed border-slate-500" aria-hidden />택1(OR) 갈래</li>
    </ul>
  );
}
