/**
 * RadarOrSpiderDiagram — 5각 레이더 2겹: 기준(회색·점선·반투명) 위에 현재(컬러)를 겹친다.
 * 상태 소유: 없음(표시 전용). 하이라이트 축은 부모가 소유하고 표와 공유한다.
 *
 * 모바일 가독성: 컨테이너 너비를 재서 반지름을 정하고, 축 라벨은 직접 배치한다(라벨 2줄: 축 이름 / 값·차이).
 * 그래서 좁은 화면에서도 라벨이 잘리거나 도형과 겹치지 않는다. 애니메이션은 현재 레이어만 250ms.
 */
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, Tooltip } from 'recharts';
import { useElementWidth, usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import { bandOf } from '../../domain/stats';
import type { AxisDef, AxisId, Stats } from '../../domain/types';

export interface RadarLayer {
  label: string;
  values: Stats;
}

export interface RadarOrSpiderDiagramProps {
  axes: AxisDef[];
  /** 배경: 목표 최소 기준선 또는 이전 측정 */
  reference: RadarLayer;
  /** 전경: 현재 스탯 */
  current: RadarLayer;
  nearRange: number;
  highlightAxis?: AxisId | null;
  onHighlight?: (axis: AxisId | null) => void;
  /** 스크린리더용 요약. 자세한 숫자는 describedBy 로 표를 가리킨다 */
  ariaLabel: string;
  describedBy?: string;
  height?: number;
  /** 'auto' = 값에 맞춰 눈금 상한(40~100)을 고른다 → 초기 진단처럼 값이 작아도 도형이 읽힌다 */
  domainMax?: number | 'auto';
}

const COLORS = {
  current: '#22d3ee',
  currentFill: '#06b6d4',
  reference: '#94a3b8',
  above: '#6ee7b7',
  near: '#cbd5e1',
  below: '#fcd34d',
};

export function RadarOrSpiderDiagram({
  axes,
  reference,
  current,
  nearRange,
  highlightAxis = null,
  onHighlight,
  ariaLabel,
  describedBy,
  height: heightProp,
  domainMax = 'auto',
}: RadarOrSpiderDiagramProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();
  const narrow = width > 0 && width < 400;
  const height = heightProp ?? (narrow ? 290 : 330);

  const peak = Math.max(...axes.map((a) => Math.max(current.values[a.id], reference.values[a.id])));
  const max = domainMax === 'auto' ? Math.min(100, Math.max(40, Math.ceil((peak + 8) / 20) * 20)) : domainMax;

  // 라벨 폭(가장 긴 축 이름 기준)을 비워 두고 반지름을 정한다. 위 라벨 1개 + 아래 라벨 2개의 높이도 비운다
  const labelW = narrow ? 56 : 70;
  const radius = Math.max(56, Math.min((width / 2 - labelW - 6) / 0.951, (height - 70) / 1.81));
  const cx = width / 2;
  const cy = 34 + radius;
  const pad = 10;

  const data = axes.map((a) => ({ axis: a.id, label: a.label, reference: reference.values[a.id], current: current.values[a.id] }));

  const renderTick = (props: { index: number }) => {
    const def = axes[props.index];
    if (!def) return <g />;
    const angle = ((90 - (360 * props.index) / axes.length) * Math.PI) / 180;
    const x = cx + (radius + pad) * Math.cos(angle);
    const y = cy - (radius + pad) * Math.sin(angle);
    const anchor = Math.cos(angle) > 0.2 ? 'start' : Math.cos(angle) < -0.2 ? 'end' : 'middle';
    const sin = Math.sin(angle);
    const y1 = sin > 0.2 ? y - 16 : sin < -0.2 ? y + 12 : y - 4;
    const diff = current.values[def.id] - reference.values[def.id];
    const band = bandOf(diff, nearRange);
    const on = highlightAxis === def.id;
    return (
      <g
        onMouseEnter={() => onHighlight?.(def.id)}
        onMouseLeave={() => onHighlight?.(null)}
        onClick={() => onHighlight?.(on ? null : def.id)}
        style={{ cursor: onHighlight ? 'pointer' : undefined }}
      >
        <text x={x} y={y1} textAnchor={anchor} fontSize={narrow ? 12 : 13} fontWeight={on ? 800 : 600} fill={on ? '#ffffff' : '#cbd5e1'}>
          {def.label}
        </text>
        <text x={x} y={y1 + 15} textAnchor={anchor} fontSize={11} fontWeight={700} fill={COLORS[band]}>
          {current.values[def.id]}
          <tspan fill="#64748b" fontWeight={500}>
            {' '}
            {band === 'above' ? '▲' : band === 'below' ? '▼' : '≈'}
            {diff > 0 ? `+${diff}` : diff}
          </tspan>
        </text>
      </g>
    );
  };

  return (
    <div ref={ref} role="img" aria-label={ariaLabel} aria-describedby={describedBy} className="w-full select-none" style={{ height }}>
      {width > 0 && (
        <RadarChart width={width} height={height} cx={cx} cy={cy} outerRadius={radius} data={data} accessibilityLayer={false} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <PolarGrid stroke="#1e293b" gridType="polygon" />
          <PolarAngleAxis dataKey="axis" tick={renderTick} tickLine={false} axisLine={false} />
          <PolarRadiusAxis domain={[0, max]} angle={54} tickCount={max / 20 + 1} axisLine={false} tick={{ fill: '#475569', fontSize: 10 }} tickFormatter={(v: number) => (v === 0 ? '' : String(v))} />
          <Radar
            name={reference.label}
            dataKey="reference"
            stroke={COLORS.reference}
            strokeWidth={1.5}
            strokeDasharray="5 4"
            fill={COLORS.reference}
            fillOpacity={0.14}
            isAnimationActive={false}
            dot={false}
            activeDot={false}
          />
          <Radar
            name={current.label}
            dataKey="current"
            stroke={COLORS.current}
            strokeWidth={2.5}
            fill={COLORS.currentFill}
            fillOpacity={0.32}
            isAnimationActive={!reduced}
            animationDuration={250}
            dot={(p: { cx?: number; cy?: number; index: number }) => (
              <circle
                key={p.index}
                cx={p.cx}
                cy={p.cy}
                r={axes[p.index]?.id === highlightAxis ? 5.5 : 3}
                fill={COLORS.current}
                stroke="#020617"
                strokeWidth={1.5}
              />
            )}
            activeDot={false}
          />
          <Tooltip cursor={false} isAnimationActive={false} content={(p) => <RadarTooltip {...(p as unknown as TooltipLike)} axes={axes} refLabel={reference.label} curLabel={current.label} />} />
        </RadarChart>
      )}
    </div>
  );
}

interface TooltipLike {
  active?: boolean;
  payload?: { payload?: { axis: AxisId; reference: number; current: number } }[];
}

function RadarTooltip({ active, payload, axes, refLabel, curLabel }: TooltipLike & { axes: AxisDef[]; refLabel: string; curLabel: string }) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  const diff = row.current - row.reference;
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-slate-200 shadow-xl">
      <div className="mb-1 font-bold text-white">{axes.find((a) => a.id === row.axis)?.label}</div>
      <div className="flex justify-between gap-4">
        <span className="text-cyan-300">{curLabel}</span>
        <b className="tabular-nums">{row.current}</b>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-slate-400">{refLabel}</span>
        <b className="tabular-nums">{row.reference}</b>
      </div>
      <div className="mt-1 border-t border-slate-700 pt-1 text-right tabular-nums text-slate-300">차이 {diff > 0 ? `+${diff}` : diff}</div>
    </div>
  );
}

/** 차트 아래 범례 (SVG 안에 두지 않아 좁은 화면에서도 공간을 먹지 않는다) */
export function RadarLegend({ referenceLabel, currentLabel }: { referenceLabel: string; currentLabel: string }) {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-300">
      <li className="flex items-center gap-1.5">
        <span className="h-2.5 w-4 rounded-sm bg-cyan-500/60 ring-2 ring-cyan-300" aria-hidden />
        {currentLabel}
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-2.5 w-4 rounded-sm border-2 border-dashed border-slate-400 bg-slate-400/20" aria-hidden />
        {referenceLabel}
      </li>
      <li className="text-slate-500">▲ 기준 위 · ≈ 근처 · ▼ 아래</li>
    </ul>
  );
}
