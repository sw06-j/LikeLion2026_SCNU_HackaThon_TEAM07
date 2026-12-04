import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Crown,
  Lightbulb,
  Lock,
  Radar,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import { STAT_KEYS, STAT_LABELS } from '../types/career';
import { isNodeActive } from '../utils/evaluateTree';

export const NodeDetailPanel: React.FC = () => {
  const activeTree = useCareerStore((s) => s.activeTree);
  const selectedNodeId = useCareerStore((s) => s.selectedNodeId);
  const selectNode = useCareerStore((s) => s.selectNode);
  const toggleLeaf = useCareerStore((s) => s.toggleLeaf);
  const setRadarModalOpen = useCareerStore((s) => s.setRadarModalOpen);
  const setSelectedComparisonJobId = useCareerStore(
    (s) => s.setSelectedComparisonJobId
  );

  const [copiedKey, setCopiedKey] = useState<'good' | 'bad' | null>(null);

  const nodeMap = new Map(activeTree.nodes.map((n) => [n.id, n]));
  const selectedNode = selectedNodeId
    ? nodeMap.get(selectedNodeId)
    : activeTree.nodes[0];

  const handleCopy = async (text: string, key: 'good' | 'bad') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  if (!selectedNode) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-slate-400">
        트리의 노드를 클릭하면 상세 정보와 AI 학습 가이드를 확인할 수 있습니다.
      </div>
    );
  }

  const isLeaf = selectedNode.type === 'LEAF';
  const isJob = selectedNode.type === 'COMPOSITE' && selectedNode.tier >= 2;
  const isChecked = isLeaf && Boolean(selectedNode.checked);
  const isUnlocked = !isLeaf && Boolean(selectedNode.unlocked);

  return (
    <aside className="flex h-full flex-col overflow-y-auto bg-slate-900/95 border-l border-slate-800">
      {/* Header */}
      <div className="border-b border-slate-800 p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isLeaf
                ? isChecked
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
                : isUnlocked
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            {isLeaf ? (
              isChecked ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> 기초 스킬 · 완료
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5" /> 기초 스킬 · 미완료
                </>
              )
            ) : isUnlocked ? (
              <>
                {isJob ? (
                  <Crown className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {isJob ? '최종 직무 · 해금 완료' : '융합 역량 · 해금 완료'}
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                {isJob ? '최종 직무 · 잠김' : '융합 역량 · 잠김'}
              </>
            )}
          </span>
        </div>

        <h2 className="text-xl font-bold text-slate-100 leading-snug">
          {selectedNode.label}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {selectedNode.description}
        </p>

        {/* LEAF ONLY: Check Toggle Button */}
        {isLeaf && (
          <button
            type="button"
            onClick={() => toggleLeaf(selectedNode.id)}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
              isChecked
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/70 hover:bg-cyan-500/30'
                : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-lg shadow-cyan-500/20'
            }`}
          >
            {isChecked ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                학습 완료 체크됨 (클릭 시 해제)
              </>
            ) : (
              <>
                <Circle className="w-4 h-4" />
                학습 완료 체크하기
              </>
            )}
          </button>
        )}

        {/* COMPOSITE ONLY: Read-only notice + optional Radar CTA for job nodes */}
        {!isLeaf && (
          <div className="mt-4 space-y-2.5">
            <div className="flex items-start gap-2 rounded-lg border border-slate-700/80 bg-slate-950/60 p-3 text-xs text-slate-400">
              <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <span>
                상위 노드는 직접 체크할 수 없습니다. 아래 해금 조건 중 하나를
                만족하면 자동으로 점등됩니다.
              </span>
            </div>

            {selectedNode.requiredMinStats && (
              <button
                type="button"
                onClick={() => {
                  setSelectedComparisonJobId(selectedNode.id);
                  setRadarModalOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition cursor-pointer"
              >
                <Radar className="w-4 h-4" />이 직무 기준선과 내 역량 비교하기
              </button>
            )}
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="flex-1 p-5 space-y-5">
        {/* LEAF: Stats Weight + AI Guide */}
        {isLeaf && (
          <>
            {selectedNode.statsWeight && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  완료 시 획득 역량 스탯
                </h3>
                <div className="flex flex-wrap gap-2">
                  {STAT_KEYS.filter(
                    (k) => (selectedNode.statsWeight?.[k] ?? 0) > 0
                  ).map((key) => (
                    <span
                      key={key}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        isChecked
                          ? 'border-cyan-500/40 bg-cyan-950/50 text-cyan-200'
                          : 'border-slate-700 bg-slate-800/70 text-slate-300'
                      }`}
                    >
                      {STAT_LABELS[key]}
                      <strong className="text-cyan-300">
                        +{selectedNode.statsWeight?.[key]}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedNode.aiGuide && (
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  올바른 AI 활용 가이드
                </h3>

                {/* Bad Prompt */}
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      AI 의존적 질문 (Bad)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-rose-100/85">
                    &ldquo;{selectedNode.aiGuide.badPrompt}&rdquo;
                  </p>
                </div>

                {/* Good Prompt */}
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      사고력 확장 질문 (Good)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(selectedNode.aiGuide!.goodPrompt, 'good')
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20 transition cursor-pointer"
                    >
                      {copiedKey === 'good' ? (
                        <>
                          <Check className="w-3 h-3" /> 복사됨
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> 복사
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-emerald-50">
                    &ldquo;{selectedNode.aiGuide.goodPrompt}&rdquo;
                  </p>
                </div>

                {/* Tip */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    학습 핵심 팁
                  </div>
                  <p className="text-xs leading-relaxed text-amber-100/90">
                    {selectedNode.aiGuide.tip}
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* COMPOSITE: Unlock Conditions Breakdown */}
        {!isLeaf && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                해금 조건 현황 (OR 중 1개 충족)
              </h3>
            </div>

            {(selectedNode.unlockConditions ?? []).map((andGroup, idx) => {
              const branchLabel = String.fromCharCode(65 + idx); // A, B, C...
              const isBranchMet =
                andGroup.length > 0 &&
                andGroup.every((id) => isNodeActive(nodeMap.get(id)));

              return (
                <div key={idx} className="space-y-2">
                  {idx > 0 && (
                    <div className="flex items-center gap-2 py-0.5">
                      <div className="h-px flex-1 bg-slate-800" />
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                        OR
                      </span>
                      <div className="h-px flex-1 bg-slate-800" />
                    </div>
                  )}

                  <div
                    className={`rounded-xl border p-3.5 ${
                      isBranchMet
                        ? 'border-amber-400/60 bg-amber-950/25'
                        : 'border-slate-800 bg-slate-950/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-200">
                        조건 {branchLabel} (모두 충족 필요)
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          isBranchMet ? 'text-amber-300' : 'text-slate-400'
                        }`}
                      >
                        {isBranchMet ? '충족됨' : '진행 중'}
                      </span>
                    </div>

                    <ul className="space-y-1.5">
                      {andGroup.map((depId) => {
                        const depNode = nodeMap.get(depId);
                        const met = isNodeActive(depNode);
                        return (
                          <li key={depId}>
                            <button
                              type="button"
                              onClick={() => selectNode(depId)}
                              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                                met
                                  ? 'bg-cyan-950/40 text-cyan-200 hover:bg-cyan-950/60'
                                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                {met ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                ) : (
                                  <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                )}
                                <span className="font-medium">
                                  {depNode?.label ?? depId}
                                </span>
                              </span>
                              <span className="flex items-center gap-1 text-[10px] opacity-75">
                                {met ? '완료' : '미완료'}
                                <ArrowUpRight className="w-3 h-3" />
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
