/**
 * 반복 요소: 버튼 · 카드 · 배지 · 진행바 · 세그먼트 · 차이 배지.
 * 기존 저장소 톤(bg-slate-950 / text-slate-100 / cyan 포인트)을 그대로 잇는다.
 */
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import type { Band, Tone } from '../../domain/types';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export { cx };

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition select-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300',
        'disabled:cursor-not-allowed disabled:opacity-40',
        size === 'sm' && 'min-h-9 px-3 text-xs',
        size === 'md' && 'min-h-11 px-4 text-sm',
        size === 'lg' && 'min-h-12 px-5 text-sm sm:text-base',
        variant === 'primary' &&
          'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 active:brightness-95',
        variant === 'secondary' && 'border border-slate-700 bg-slate-800/80 text-slate-100 hover:border-slate-500 hover:bg-slate-700/80',
        variant === 'ghost' && 'text-slate-300 hover:bg-slate-800 hover:text-white',
        variant === 'danger' && 'border border-amber-500/50 bg-amber-500/10 text-amber-100 hover:bg-amber-500/20',
        className
      )}
    >
      {children}
    </button>
  );
}

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <section {...rest} className={cx('rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5', className)}>
      {children}
    </section>
  );
}

export function CardTitle({ icon, children, aside, id }: { icon?: ReactNode; children: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 id={id} className="flex items-center gap-2 text-sm font-bold text-slate-100">
        {icon}
        {children}
      </h2>
      {aside}
    </div>
  );
}

const TONE: Record<Tone | 'slate' | 'violet', string> = {
  emerald: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
  cyan: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200',
  amber: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  orange: 'border-orange-500/40 bg-orange-500/15 text-orange-200',
  violet: 'border-violet-500/40 bg-violet-500/15 text-violet-200',
  slate: 'border-slate-700 bg-slate-800 text-slate-300',
};
export function Badge({ tone = 'slate', children, className }: { tone?: keyof typeof TONE; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold', TONE[tone], className)}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, max = 100, label, tone = 'cyan' }: { value: number; max?: number; label: string; tone?: 'cyan' | 'emerald' | 'amber' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
      <div
        className={cx(
          'h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none',
          tone === 'cyan' && 'bg-gradient-to-r from-cyan-400 to-emerald-400',
          tone === 'emerald' && 'bg-emerald-400',
          tone === 'amber' && 'bg-amber-400'
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** 라디오 그룹 의미의 세그먼트 버튼 (비교 기준 전환 등) */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cx(
              'min-h-9 rounded-lg border px-3 text-xs font-semibold transition',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-300',
              on ? 'border-cyan-400 bg-cyan-500/15 text-cyan-100' : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500 hover:text-slate-200'
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const BAND_STYLE: Record<Band, { cls: string; mark: string; sr: string }> = {
  above: { cls: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30', mark: '▲', sr: '높음' },
  near: { cls: 'text-slate-300 bg-slate-800 border-slate-700', mark: '≈', sr: '비슷함' },
  below: { cls: 'text-amber-200 bg-amber-500/10 border-amber-500/30', mark: '▼', sr: '낮음' },
};
/** 색만으로 구분하지 않게 기호(▲ ≈ ▼)와 부호를 함께 쓴다 */
export function DiffBadge({ diff, band, referenceLabel = '기준' }: { diff: number; band: Band; referenceLabel?: string }) {
  const s = BAND_STYLE[band];
  return (
    <span className={cx('inline-flex min-w-14 items-center justify-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-bold tabular-nums', s.cls)}>
      <span aria-hidden>{s.mark}</span>
      {diff > 0 ? `+${diff}` : diff}
      <span className="sr-only">
        {referenceLabel}보다 {Math.abs(diff)} {s.sr}
      </span>
    </span>
  );
}
