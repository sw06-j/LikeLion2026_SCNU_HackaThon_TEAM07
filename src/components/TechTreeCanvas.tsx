import React, { useEffect, useMemo } from 'react';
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

  const { nodes, edges } = useMemo(
    () => buildFlowElements(activeTree, selectedNodeId, toggleLeaf),
    [activeTree, selectedNodeId, toggleLeaf]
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
          color="var(--color-slate-800)"
        />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => {
            const tn = (node.data as { treeNode?: { type: string; checked?: boolean; unlocked?: boolean } })?.treeNode;
            if (!tn) return 'var(--color-edge-idle)';
            if (tn.type === 'LEAF' && tn.checked) return 'var(--color-chart-current)';
            if (tn.type === 'COMPOSITE' && tn.unlocked) return 'var(--color-edge-path-auto)';
            return 'var(--color-edge-idle)';
          }}
          maskColor="rgb(11 18 32 / 0.72)" /* slate-950 토큰 #0b1220 */
        />
      </ReactFlow>

      {/* Bottom Legend Overlay */}
      <div className="pointer-events-none absolute bottom-4 left-16 z-10 hidden sm:flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2 text-xs text-slate-300 backdrop-blur">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
          잠김/미완료
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_var(--color-chart-current)]" />
          체크된 기초 스킬
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_var(--color-edge-path-auto)]" />
          자동 해금된 상위/직업 노드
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
