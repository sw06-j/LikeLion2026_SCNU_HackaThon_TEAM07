import { CheckCircle2, Info, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cx } from './primitives';

/** 해금·도달·티어 알림. 스크린리더에는 polite 로 읽힌다 */
export function Toasts() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-3 z-[60] flex flex-col items-center gap-2 px-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cx(
            'pointer-events-auto flex w-full max-w-md items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm shadow-xl backdrop-blur',
            t.tone === 'success' ? 'border-amber-400/50 bg-slate-900/95 text-amber-100' : 'border-cyan-500/40 bg-slate-900/95 text-cyan-100'
          )}
        >
          {t.tone === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden /> : <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden />}
          <span className="flex-1">{t.text}</span>
          <button type="button" onClick={() => dismiss(t.id)} aria-label="알림 닫기" className="-m-1 rounded p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
