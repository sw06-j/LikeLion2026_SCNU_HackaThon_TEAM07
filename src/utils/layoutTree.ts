import dagre from 'dagre';
import { Edge, MarkerType, Node } from '@xyflow/react';
import { CareerTree, TreeNode } from '../types/career';
import { areCompositeConditionsMet, isNodeActive } from './evaluateTree';

export interface SkillNodeData extends Record<string, unknown> {
  treeNode: TreeNode;
  isSelected: boolean;
  isCompositeQuizReady: boolean;
  hasOutgoingEdge: boolean;
  onQuickToggleLeaf: (nodeId: string) => void;
}

const NODE_WIDTH = 244;
const NODE_HEIGHT = 104;

export function buildFlowElements(
  tree: CareerTree,
  selectedNodeId: string | null,
  onQuickToggleLeaf: (nodeId: string) => void
): { nodes: Node<SkillNodeData>[]; edges: Edge[] } {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: 'BT', // Bottom-to-Top: Leaf(0) at bottom -> Mid(1) -> Job(2) at top
    nodesep: 40,
    ranksep: 96,
    marginx: 32,
    marginy: 32,
  });

  const nodeMap = new Map<string, TreeNode>();
  for (const node of tree.nodes) {
    nodeMap.set(node.id, node);
    dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  for (const edge of tree.edges) {
    if (nodeMap.has(edge.source) && nodeMap.has(edge.target)) {
      dagreGraph.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(dagreGraph);

  const outgoingSources = new Set(tree.edges.map((e) => e.source));

  const flowNodes: Node<SkillNodeData>[] = tree.nodes.map((treeNode) => {
    const pos = dagreGraph.node(treeNode.id);
    const isCompositeQuizReady =
      treeNode.type === 'COMPOSITE' &&
      Boolean(treeNode.quiz) &&
      !treeNode.unlocked &&
      areCompositeConditionsMet(treeNode, nodeMap);

    return {
      id: treeNode.id,
      type: 'skillNode',
      position: {
        x: (pos?.x ?? 0) - NODE_WIDTH / 2,
        y: (pos?.y ?? 0) - NODE_HEIGHT / 2,
      },
      data: {
        treeNode,
        isSelected: treeNode.id === selectedNodeId,
        isCompositeQuizReady,
        hasOutgoingEdge: outgoingSources.has(treeNode.id),
        onQuickToggleLeaf,
      },
    };
  });

  const flowEdges: Edge[] = tree.edges.map((edge) => {
    const sourceNode = nodeMap.get(edge.source);
    const targetNode = nodeMap.get(edge.target);
    const sourceActive = isNodeActive(sourceNode);
    const targetActive = isNodeActive(targetNode);

    const strokeColor = targetActive
      ? '#fbbf24' // amber-400 when target composite is unlocked
      : sourceActive
        ? '#22d3ee' // cyan-400 when source is completed
        : '#334155'; // slate-700 inactive

    return {
      id: `${edge.source}->${edge.target}`,
      source: edge.source,
      target: edge.target,
      type: 'smoothstep',
      animated: sourceActive,
      style: {
        stroke: strokeColor,
        strokeWidth: sourceActive ? 2.5 : 1.5,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 16,
        height: 16,
        color: strokeColor,
      },
    };
  });

  return { nodes: flowNodes, edges: flowEdges };
}
