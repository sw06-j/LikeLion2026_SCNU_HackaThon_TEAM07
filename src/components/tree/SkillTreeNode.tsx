/**
 * 테크트리 노드 카드 (기존 SkillTreeNode 계승).
 * 바뀐 점: 상태 4종(잠김·열림·완료·도달), 카드 전체가 <button>이라 키보드 Enter/Space 로 선택,
 * 체크 토글은 카드와 형제인 별도 버튼(중첩 버튼 없음), OR 로 열린 노드는 '어떤 조합으로 열렸는지' 표시.
 */
import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { CheckCircle2, Circle, Crown, Layers, Lock, Sparkles } from 'lucide-react';
import type { NodeKind } from '../../domain/types';
import type { NodeState } from '../../domain/graph';
import { cx } from '../ui/primitives';
import { NODE_W } from './layout';

export interface SkillNodeData extends Record<string, unknown> {
  nodeId: string;
  label: string;
  kind: NodeKind;
  state: NodeState;
  axisLabel?: string;
  subtitle: string;
  recommended: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

const STATE_LABEL: Record<NodeState, string> = { locked: '잠김', available: '열림', checked: '완료', reached: '도달' };

function SkillTreeNodeImpl({ data }: NodeProps) {
  const d = data as SkillNodeData;
  const auto = d.kind !== 'skill';
  const glow =
    d.state === 'available'
      ? 'border-cyan-400/90 bg-slate-900 text-slate-50 shadow-[0_0_18px_rgba(34,211,238,0.35)]'
      : d.state === 'checked'
        ? 'border-cyan-300 bg-cyan-950/80 text-cyan-50'
        : d.state === 'reached'
          ? 'border-amber-400 bg-amber-950/50 text-amber-50 shadow-[0_0_20px_rgba(251,191,36,0.45)]'
          : 'border-slate-700 bg-slate-900/90 text-slate-400';

  return (
    <div className={cx('relative rounded-xl border-2 transition-colors', glow, d.recommended && d.state === 'locked' && 'border-dashed', d.selected && 'ring-2 ring-white/80 ring-offset-2 ring-offset-slate-950')} style={{ width: NODE_W }}>
      <Handle type="target" position={Position.Bottom} className="!h-2 !w-2 !border-0 !bg-slate-500" isConnectable={false} />
      <Handle type="source" position={Position.Top} className="!h-2 !w-2 !border-0 !bg-slate-500" isConnectable={false} />

      <button
        type="button"
        onClick={() => d.onSelect(d.nodeId)}
        aria-label={`${d.label}, ${STATE_LABEL[d.state]}${d.axisLabel ? `, ${d.axisLabel}` : ''}. 상세 보기`}
        className="nodrag block w-full rounded-xl px-3 pb-2.5 pt-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        <span className="mb-1 flex items-center gap-1.5 pr-9 text-[10px] font-semibold uppercase tracking-wide opacity-80">
          {d.kind === 'job' ? <Crown className="h-3 w-3" aria-hidden /> : d.kind === 'milestone' ? <Layers className="h-3 w-3" aria-hidden /> : null}
          {d.kind === 'job' ? '목표 직무' : d.kind === 'milestone' ? '단계' : d.axisLabel}
          {d.recommended && <span className="rounded bg-slate-800 px-1 normal-case text-slate-300">추천</span>}
        </span>
        <span className={cx('block pr-8 font-bold leading-snug', d.kind === 'job' ? 'text-[15px]' : 'text-sm')}>{d.label}</span>
        <span className="mt-1 block truncate text-[11px] opacity-75">{d.subtitle}</span>
      </button>

      {!auto ? (
        <button
          type="button"
          onClick={() => d.onToggle(d.nodeId)}
          aria-pressed={d.state === 'checked'}
          aria-label={d.state === 'locked' ? `${d.label} 잠김 — 먼저 끝낼 노드 보기` : d.state === 'checked' ? `${d.label} 학습 완료 해제` : `${d.label} 학습 완료로 표시`}
          className={cx(
            'nodrag absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full transition',
            'focus-visible:outline-2 focus-visible:outline-cyan-300',
            d.state === 'checked' ? 'text-cyan-200 hover:text-white' : d.state === 'available' ? 'text-cyan-300 hover:bg-cyan-500/15' : 'text-slate-600'
          )}
        >
          {d.state === 'checked' ? <CheckCircle2 className="h-6 w-6" aria-hidden /> : d.state === 'locked' ? <Lock className="h-4 w-4" aria-hidden /> : <Circle className="h-6 w-6" aria-hidden />}
        </button>
      ) : (
        <span className="pointer-events-none absolute right-3 top-3" aria-hidden>
          {d.state === 'reached' ? <Sparkles className="h-4 w-4 text-amber-300" /> : <Lock className="h-4 w-4 text-slate-600" />}
        </span>
      )}
    </div>
  );
}

export const SkillTreeNode = memo(SkillTreeNodeImpl);
