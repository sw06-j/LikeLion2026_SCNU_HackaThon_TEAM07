/** 상단 브랜드 + 흐름 내비게이션 (진단 → 결과 → 진로 → 트리 → 검증 → 성장) */
import { Sparkles } from 'lucide-react';
import { useAppStore, type ScreenId } from '../../store/useAppStore';
import { cx } from './primitives';

const STEPS: { id: ScreenId; label: string }[] = [
  { id: 'diagnosis', label: '진단' },
  { id: 'result', label: '결과' },
  { id: 'career', label: '진로' },
  { id: 'tree', label: '테크트리' },
  { id: 'verify', label: '검증' },
  { id: 'growth', label: '성장' },
];

export function AppHeader({ current }: { current: ScreenId }) {
  const setScreen = useAppStore((s) => s.setScreen);
  const hasDiagnosis = useAppStore((s) => s.diagnosis !== null);
  const hasCareer = useAppStore((s) => s.careerId !== null);
  const blocked = (id: ScreenId) => {
    if (id === 'diagnosis') return null;
    if (!hasDiagnosis) return '자가진단을 먼저 마쳐 주세요';
    if (id === 'tree' && !hasCareer) return '진로를 먼저 골라 주세요';
    return null;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 sm:px-6">
        <div className="flex items-center gap-1.5 text-sm font-extrabold text-white">
          <Sparkles className="h-4 w-4 text-cyan-300" aria-hidden />
          SkillTree AI
        </div>
        <nav aria-label="진행 단계" className="-mx-1 flex min-w-0 flex-1 overflow-x-auto">
          <ol className="flex gap-1 px-1">
            {STEPS.map((step, i) => {
              const reason = blocked(step.id);
              const active = step.id === current;
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => !reason && setScreen(step.id)}
                    aria-current={active ? 'step' : undefined}
                    aria-disabled={reason ? true : undefined}
                    title={reason ?? undefined}
                    className={cx(
                      'flex min-h-10 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition',
                      'focus-visible:outline-2 focus-visible:outline-cyan-300',
                      active ? 'bg-cyan-500/15 text-cyan-100' : reason ? 'cursor-not-allowed text-slate-600' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                    )}
                  >
                    <span className={cx('tabular-nums', active ? 'text-cyan-300' : 'text-slate-600')} aria-hidden>
                      {i + 1}
                    </span>
                    {step.label}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </header>
  );
}
