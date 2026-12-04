/**
 * 목록 보기 — 좁은 화면의 기본 보기이자 스크린리더용 대안.
 * 같은 단계(선수 깊이)끼리 묶고, 체크 버튼은 44px 터치 영역.
 */
import { useMemo } from 'react';
import { CheckCircle2, ChevronRight, Circle, Crown, Layers, Lock, Sparkles } from 'lucide-react';
import { GRAPH } from '../../data';
import { depthMap, type NodeState, type TreeView } from '../../domain/graph';
import { cx } from '../ui/primitives';
import { nodeAxisLabel, nodeSubtitle } from './nodePresentation';

export interface TreeListViewProps {
  view: TreeView;
  states: Map<string, NodeState>;
  checked: ReadonlySet<string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

const STATE_SR: Record<NodeState, string> = { locked: '잠김', available: '열림', checked: '완료', reached: '도달' };

export function TreeListView({ view, states, checked, selectedId, onSelect, onToggle }: TreeListViewProps) {
  const groups = useMemo(() => {
    const depth = depthMap(GRAPH, view.visible);
    const jobs = GRAPH.order.filter((id) => view.visible.has(id) && GRAPH.nodes.get(id)?.kind === 'job');
    const byLevel = new Map<number, string[]>();
    for (const id of GRAPH.order) {
      if (!view.visible.has(id) || GRAPH.nodes.get(id)?.kind === 'job') continue;
      const d = depth.get(id) ?? 0;
      byLevel.set(d, [...(byLevel.get(d) ?? []), id]);
    }
    return [
      ...[...byLevel.entries()].sort((a, b) => a[0] - b[0]).map(([d, ids]) => ({ title: d === 0 ? '1단계 · 바로 시작할 수 있어요' : `${d + 1}단계`, ids })),
      { title: '목표 직무', ids: jobs },
    ].filter((g) => g.ids.length);
  }, [view]);

  if (!groups.length) return <p className="p-4 text-sm text-slate-400">이 진로에 표시할 노드가 없어요.</p>;

  return (
    <div className="space-y-5 p-3 sm:p-4">
      {groups.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h3 className="mb-2 text-xs font-semibold text-slate-400">{g.title}</h3>
          <ul className="space-y-2">
            {g.ids.map((id) => {
              const node = GRAPH.nodes.get(id)!;
              const state = states.get(id) ?? 'locked';
              const skill = node.kind === 'skill';
              return (
                <li
                  key={id}
                  className={cx(
                    'flex items-stretch overflow-hidden rounded-xl border transition-colors',
                    state === 'available' && 'border-cyan-400/70 bg-slate-900 shadow-[0_0_12px_rgba(34,211,238,0.18)]',
                    state === 'checked' && 'border-cyan-300/60 bg-cyan-950/50',
                    state === 'reached' && 'border-amber-400/70 bg-amber-950/30',
                    state === 'locked' && 'border-slate-800 bg-slate-900/60',
                    id === selectedId && 'ring-2 ring-white/70'
                  )}
                >
                  <button type="button" onClick={() => onSelect(id)} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300">
                    <span className={cx('shrink-0', state === 'reached' ? 'text-amber-300' : state === 'locked' ? 'text-slate-600' : 'text-cyan-300')} aria-hidden>
                      {node.kind === 'job' ? <Crown className="h-4 w-4" /> : node.kind === 'milestone' ? <Layers className="h-4 w-4" /> : state === 'locked' ? <Lock className="h-4 w-4" /> : state === 'checked' ? <CheckCircle2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className={cx('block truncate text-sm font-bold', state === 'locked' ? 'text-slate-400' : 'text-slate-50')}>
                        {node.label}
                        <span className="sr-only">, {STATE_SR[state]}</span>
                      </span>
                      <span className="block truncate text-xs text-slate-400">
                        {skill && nodeAxisLabel(id) ? `${nodeAxisLabel(id)} · ` : ''}
                        {nodeSubtitle(id, states, checked)}
                        {view.recommended.has(id) ? ' · 추천' : ''}
                      </span>
                    </span>
                    <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-600" aria-hidden />
                  </button>
                  {skill && (
                    <button
                      type="button"
                      onClick={() => onToggle(id)}
                      aria-pressed={state === 'checked'}
                      aria-label={state === 'locked' ? `${node.label} 잠김 — 먼저 끝낼 노드 보기` : state === 'checked' ? `${node.label} 학습 완료 해제` : `${node.label} 학습 완료로 표시`}
                      className={cx(
                        'flex w-14 shrink-0 items-center justify-center border-l transition',
                        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
                        state === 'checked' ? 'border-cyan-300/30 text-cyan-200' : state === 'available' ? 'border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/10 active:bg-cyan-500/20' : 'border-slate-800 text-slate-600'
                      )}
                    >
                      {state === 'checked' ? <CheckCircle2 className="h-6 w-6" aria-hidden /> : state === 'locked' ? <Lock className="h-4 w-4" aria-hidden /> : <Circle className="h-6 w-6" aria-hidden />}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
