/**
 * NextActionRouter — 결과 화면에서 다음 행동으로 가는 진입점.
 * 상태 소유: 없음. 항목 목록(라벨·설명·이동 함수)은 화면이 만들어 넘긴다 → 같은 컴포넌트를 다른 화면에서도 쓸 수 있다.
 */
import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cx } from '../ui/primitives';

export interface NextAction {
  id: string;
  label: string;
  description: string;
  icon: ReactNode;
  badge?: string;
  primary?: boolean;
  onSelect: () => void;
}

export function NextActionRouter({ actions, title = '다음으로 할 수 있는 것' }: { actions: NextAction[]; title?: string }) {
  const primary = actions.find((a) => a.primary);
  const rest = actions.filter((a) => a !== primary);
  return (
    <section aria-labelledby="next-actions">
      <h2 id="next-actions" className="mb-2 text-sm font-bold text-slate-100">
        {title}
      </h2>
      {primary && (
        <button
          type="button"
          onClick={primary.onSelect}
          className="mb-2 flex min-h-14 w-full items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-3 text-left text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
        >
          <span className="flex items-center gap-3">
            {primary.icon}
            <span>
              <span className="block text-sm font-extrabold">{primary.label}</span>
              <span className="block text-xs font-medium text-slate-900/80">{primary.description}</span>
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0" aria-hidden />
        </button>
      )}
      <ul className="grid gap-2 sm:grid-cols-2">
        {rest.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={a.onSelect}
              className={cx(
                'flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-3 text-left transition',
                'hover:border-cyan-400/50 hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-300'
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-cyan-300">{a.icon}</span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
                    {a.label}
                    {a.badge && <span className="rounded bg-slate-800 px-1.5 text-[10px] font-semibold text-slate-300">{a.badge}</span>}
                  </span>
                  <span className="block text-xs text-slate-400">{a.description}</span>
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
