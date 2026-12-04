/** OPEN(탐색형): 후보 직무별 근접도. 선택하면 레이더 비교 대상, '목표로 고정'하면 FIXED 트리로 전환(체크는 그대로) */
import { Crown, Pin } from 'lucide-react';
import type { JobProgress } from '../../store/derived';
import { ProgressBar, cx } from '../ui/primitives';

export function JobProgressChips({
  items,
  focusId,
  onFocus,
  onFix,
}: {
  items: JobProgress[];
  focusId: string | null;
  onFocus: (jobId: string) => void;
  onFix: (jobId: string) => void;
}) {
  return (
    <div>
      <div role="radiogroup" aria-label="비교할 후보 직무" className="flex gap-2 overflow-x-auto pb-1">
        {items.map(({ job, reached, progress, axesMet }) => {
          const on = job.id === focusId;
          return (
            <button
              key={job.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onFocus(job.id)}
              className={cx(
                'min-h-14 w-40 shrink-0 rounded-xl border px-3 py-2 text-left transition',
                'focus-visible:outline-2 focus-visible:outline-cyan-300',
                on ? 'border-cyan-400 bg-cyan-500/10' : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
              )}
            >
              <span className="flex items-center justify-between gap-1 text-xs font-bold text-slate-100">
                <span className="truncate">{job.label}</span>
                {reached ? <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-label="도달" /> : <span className="tabular-nums text-cyan-300">{progress}%</span>}
              </span>
              <span className="my-1.5 block">
                <ProgressBar value={progress} label={`${job.label} 트리 근접도`} tone={reached ? 'amber' : 'cyan'} />
              </span>
              <span className="block text-[11px] text-slate-400">기준 충족 {axesMet}/5축</span>
            </button>
          );
        })}
      </div>
      {focusId && (
        <button type="button" onClick={() => onFix(focusId)} className="mt-1 inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/10">
          <Pin className="h-3.5 w-3.5" aria-hidden /> 이 직무를 목표로 고정하기 (체크한 노드는 그대로)
        </button>
      )}
    </div>
  );
}
