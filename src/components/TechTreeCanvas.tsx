import React, { useCallback, useEffect, useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import { useCareerStore } from '../store/useCareerStore';
import { buildFlowElements } from '../utils/layoutTree';
import { SkillTreeNode } from './SkillTreeNode';

const nodeTypes = {
  skillNode: SkillTreeNode,
};

const TechTreeCanvasInner: React.FC = () => {
  const activeTree = useCareerStore((s) => s.activeTree);
  const selectedNodeId = useCareerStore((s) => s.selectedNodeId);
  const selectNode = useCareerStore((s) => s.selectNode);
  const toggleLeaf = useCareerStore((s) => s.toggleLeaf);
  const { fitView } = useReactFlow();

  // Quiz Gate rule: unchecked LEAF nodes with a quiz open in the detail panel instead of bypassing
  const handleLeafAction = useCallback(
    (nodeId: string) => {
      const target = activeTree.nodes.find((n) => n.id === nodeId);
      if (!target || target.type !== 'LEAF') return;

      if (target.checked || !target.quiz) {
        toggleLeaf(nodeId);
      } else {
        selectNode(nodeId);
      }
    },
    [activeTree.nodes, selectNode, toggleLeaf]
  );

  const { nodes, edges } = useMemo(
    () => buildFlowElements(activeTree, selectedNodeId, handleLeafAction),
    [activeTree, selectedNodeId, handleLeafAction]
  );

  // Re-fit viewport whenever the loaded tree ID changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.22, duration: 350 });
    }, 50);
    return () => clearTimeout(timer);
  }, [activeTree.id, fitView]);

  return (
    <div className="relative w-full h-full bg-slate-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => selectNode(node.id)}
        fitView
        fitViewOptions={{ padding: 0.22 }}
        minZoom={0.35}
        maxZoom={1.6}
        nodesDraggable={false}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.2}
          color="#1e293b"
        />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => {
            const tn = (
              node.data as {
                treeNode?: { type: string; checked?: boolean; unlocked?: boolean };
              }
            )?.treeNode;
            if (!tn) return '#334155';
            if (tn.type === 'LEAF' && tn.checked) return '#22d3ee';
            if (tn.type === 'COMPOSITE' && tn.unlocked) return '#fbbf24';
            return '#334155';
          }}
          maskColor="rgba(2, 6, 23, 0.72)"
        />
      </ReactFlow>

      {/* Bottom Legend Overlay */}
      <div className="pointer-events-none absolute bottom-4 left-16 z-10 hidden sm:flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2 text-xs text-slate-300 backdrop-blur">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
          잠김/미검증
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          퀴즈 통과·완료 리프
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
          자동 해금 상위/직업
        </span>
      </div>
    </div>
  );
};

export const TechTreeCanvas: React.FC = () => (
  <ReactFlowProvider>
    <TechTreeCanvasInner />
  </ReactFlowProvider>
);
