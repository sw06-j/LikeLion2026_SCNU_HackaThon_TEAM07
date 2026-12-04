/**
 * DiagnosisResultTable — 5축 역량 표: 축명 / 현재 / 기준 / 차이 / 짧은 해석.
 * 상태 소유: 없음. rows 는 compareRows() 결과(레이더와 같은 데이터), 하이라이트 축은 부모 소유.
 *
 * 모바일: 해석 열을 따로 두지 않고 축 이름 아래 한 줄로 내려 표 너비를 화면 안에 맞춘다(가로 스크롤 없음).
 * 행에 포커스·마우스를 올리면 레이더의 같은 축이 강조된다.
 */
import type { AxisRow } from '../../domain/stats';
import type { AxisId } from '../../domain/types';
import { DiffBadge, cx } from '../ui/primitives';

export interface DiagnosisResultTableProps {
  id?: string;
  caption: string;
  rows: AxisRow[];
  columns?: { current: string; reference: string; diff: string; reading: string };
  highlightAxis?: AxisId | null;
  onHighlight?: (axis: AxisId | null) => void;
  /** 'change' 이면 해석 대신 이동 여부를 보여 준다 (검증 테스트) */
  mode?: 'gap' | 'change';
  /** change 모드에서 '움직였다'고 볼 최소 차이 */
  threshold?: number;
}

export function DiagnosisResultTable({
  id,
  caption,
  rows,
  columns = { current: '현재', reference: '기준', diff: '차이', reading: '해석' },
  highlightAxis = null,
  onHighlight,
  mode = 'gap',
  threshold = 5,
}: DiagnosisResultTableProps) {
  if (!rows.length) return <p className="text-sm text-slate-400">표시할 축 데이터가 없어요.</p>;

  const readingOf = (r: AxisRow) => {
    if (mode === 'gap') return r.reading;
    if (Math.abs(r.diff) < threshold) return '변화 없음 (측정 오차 범위)';
    return r.diff > 0 ? '올라갔어요' : '내려갔어요 — 상황 질문에서 다른 선택을 했어요';
  };
  const moved = (r: AxisRow) => mode === 'change' && Math.abs(r.diff) >= threshold;

  return (
    <table id={id} className="w-full table-fixed border-separate border-spacing-y-1 text-sm">
      <caption className="mb-1 text-left text-xs text-slate-400">{caption}</caption>
      <thead>
        <tr className="text-[11px] text-slate-400">
          <th scope="col" className="px-2 pb-1 text-left font-semibold">축</th>
          <th scope="col" className="w-12 pb-1 text-right font-semibold">{columns.current}</th>
          <th scope="col" className="w-12 pb-1 text-right font-semibold">{columns.reference}</th>
          <th scope="col" className="w-[4.5rem] pb-1 text-center font-semibold sm:w-20">{columns.diff}</th>
          <th scope="col" className="hidden pb-1 pl-3 text-left font-semibold md:table-cell md:w-[42%]">{columns.reading}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const on = highlightAxis === r.axis;
          return (
            <tr
              key={r.axis}
              tabIndex={onHighlight ? 0 : undefined}
              onMouseEnter={() => onHighlight?.(r.axis)}
              onMouseLeave={() => onHighlight?.(null)}
              onFocus={() => onHighlight?.(r.axis)}
              onBlur={() => onHighlight?.(null)}
              className={cx(
                'align-top outline-none transition-colors [&>*]:py-2',
                '[&>*:first-child]:rounded-l-lg [&>*:last-child]:rounded-r-lg',
                on ? '[&>*]:bg-cyan-500/10' : '[&>*]:bg-slate-950/60',
                moved(r) && !on && '[&>*]:bg-amber-500/5',
                'focus-visible:[&>*]:bg-cyan-500/15'
              )}
            >
              <th scope="row" className="px-2 text-left font-semibold text-slate-100">
                <span className="flex items-center gap-1.5">
                  {r.label}
                  {moved(r) && <span className="rounded bg-amber-400/20 px-1 text-[10px] font-bold text-amber-200">움직임</span>}
                </span>
                <span className="mt-0.5 block text-xs font-normal leading-snug text-slate-400 md:hidden">{readingOf(r)}</span>
              </th>
              <td className="text-right font-bold tabular-nums text-cyan-200">{r.current}</td>
              <td className="text-right tabular-nums text-slate-400">{r.reference}</td>
              <td className="text-center">
                <DiffBadge diff={r.diff} band={mode === 'change' ? (moved(r) ? (r.diff > 0 ? 'above' : 'below') : 'near') : r.band} referenceLabel={columns.reference} />
              </td>
              <td className="hidden pl-3 pr-2 text-xs leading-snug text-slate-300 md:table-cell">{readingOf(r)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
