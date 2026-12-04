import React from 'react';
import { Handle, NodeProps, Position } from '@xyflow/react';
import {
  BadgeCheck,
  CheckCircle2,
  Circle,
  Crown,
  HelpCircle,
  Layers,
  Lock,
  Sparkles,
} from 'lucide-react';
import { LEAF_CATEGORY_LABELS } from '../types/career';
import { SkillNodeData } from '../utils/layoutTree';

export const SkillTreeNode: React.FC<NodeProps> = ({ data }) => {
  const {
    treeNode,
    isSelected,
    isCompositeQuizReady,
    hasOutgoingEdge,
    onQuickToggleLeaf,
  } = data as unknown as SkillNodeData;

  const isLeaf = treeNode.type === 'LEAF';
  const isJob =
    treeNode.type === 'COMPOSITE' && Boolean(treeNode.requiredMinStats);
  const isMaster = isJob && !hasOutgoingEdge && treeNode.tier >= 4;
  const isChecked = isLeaf && Boolean(treeNode.checked);
  const isUnlocked = !isLeaf && Boolean(treeNode.unlocked);
  const requiresQuiz = isLeaf && !isChecked && Boolean(treeNode.quiz);

  // State-specific styles per spec (+ violet glow when a COMPOSITE node is ready for its mastery quiz)
  let containerClass =
    'bg-slate-800/95 text-slate-400 border-slate-700 hover:border-slate-500';
  if (isChecked) {
    containerClass =
      'border-cyan-400 bg-cyan-950/70 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.28)]';
  } else if (isUnlocked) {
    containerClass =
      'border-amber-400 bg-amber-950/40 text-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.5)]';
  } else if (isCompositeQuizReady) {
    containerClass =
      'border-violet-400 bg-violet-950/60 text-violet-100 shadow-[0_0_16px_rgba(167,139,250,0.45)]';
  }

  const selectedRing = isSelected
    ? 'ring-2 ring-white/80 ring-offset-2 ring-offset-slate-950'
    : '';

  const tierBadge = isLeaf
    ? treeNode.category
      ? LEAF_CATEGORY_LABELS[treeNode.category]
      : '원자 스킬'
    : isMaster
      ? 'MASTER · 상위 아키텍트'
      : isJob
        ? 'JOB · 전문 직무'
        : `TIER ${treeNode.tier} · 중간 해금`;

  return (
    <div
      className={`relative w-[244px] rounded-xl border-2 px-3.5 py-2.5 transition-all duration-200 select-none cursor-pointer ${containerClass} ${selectedRing}`}
    >
      {/* Top Handle (outgoing to higher tier) */}
      {hasOutgoingEdge && (
        <Handle
          type="source"
          position={Position.Top}
          className="!w-2.5 !h-2.5 !bg-slate-400 !border-slate-900"
        />
      )}

      {/* Bottom Handle (incoming from lower tier) */}
      {!isLeaf && (
        <Handle
          type="target"
          position={Position.Bottom}
          className="!w-2.5 !h-2.5 !bg-slate-400 !border-slate-900"
        />
      )}

      <div className="flex items-center justify-between gap-1.5 mb-1.5">
        <span
          className={`inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded ${
            isChecked
              ? 'bg-cyan-500/20 text-cyan-300'
              : isUnlocked
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-slate-900/70 text-slate-300'
          }`}
        >
          {isLeaf && treeNode.category === 'CERTIFICATION' && (
            <BadgeCheck className="w-3 h-3 text-cyan-400" />
          )}
          {tierBadge}
        </span>

        {isLeaf ? (
          <button
            type="button"
            title={
              isChecked
                ? '완료 해제 (연쇄 소등)'
                : requiresQuiz
                  ? '클릭하여 실력 검증 퀴즈 풀기'
                  : '학습 완료 체크'
            }
            onClick={(e) => {
              e.stopPropagation();
              onQuickToggleLeaf(treeNode.id);
            }}
            className={`p-0.5 rounded-full transition-transform hover:scale-110 ${
              isChecked
                ? 'text-cyan-300 hover:text-cyan-200'
                : requiresQuiz
                  ? 'text-amber-300/90 hover:text-amber-200'
                  : 'text-slate-500 hover:text-cyan-300'
            }`}
          >
            {isChecked ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : requiresQuiz ? (
              <HelpCircle className="w-5 h-5" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </button>
        ) : (
          <div
            title={
              isUnlocked
                ? '해금 완료 (자동 점등)'
                : isCompositeQuizReady
                  ? '하위 조건 충족! 클릭하여 종합 승급 퀴즈 풀기'
                  : '잠김 (하위 조건 필요)'
            }
            className="flex items-center"
          >
            {isUnlocked ? (
              isJob ? (
                <Crown className="w-5 h-5 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
              ) : (
                <Sparkles className="w-4 h-4 text-amber-300" />
              )
            ) : isCompositeQuizReady ? (
              <HelpCircle className="w-5 h-5 text-violet-300 animate-pulse" />
            ) : (
              <Lock className="w-4 h-4 text-slate-500" />
            )}
          </div>
        )}
      </div>

      <div className="flex items-start gap-1.5">
        {!isLeaf && !isJob && (
          <Layers
            className={`w-4 h-4 mt-0.5 shrink-0 ${
              isUnlocked ? 'text-amber-300' : 'text-slate-500'
            }`}
          />
        )}
        <h3 className="text-[13px] font-bold leading-snug line-clamp-2">
          {treeNode.label}
        </h3>
      </div>

      <p className="mt-1.5 text-[11px] opacity-80 truncate">
        {isLeaf
          ? isChecked
            ? `검증 완료 · ${treeNode.officialSource ?? 'AI 가이드 보기'}`
            : requiresQuiz
              ? `퀴즈 통과 필요 · ${treeNode.officialSource ?? '검증 기준 확인'}`
              : treeNode.officialSource ?? '체크하여 역량 획득'
          : isUnlocked
            ? '해금됨! 상위 단계 도달'
            : isCompositeQuizReady
              ? '조건 충족 · 클릭하여 승급 퀴즈 풀기'
              : treeNode.quiz
                ? '하위 조건 + 종합 퀴즈 필요'
                : '자동 해금 (직접 체크 불가)'}
      </p>
    </div>
  );
};
