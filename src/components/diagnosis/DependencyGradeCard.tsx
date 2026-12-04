/**
 * DependencyGradeCard — AI 의존도 등급 + 요약. 5축과 따로 보여 준다
 * (레이더는 '클수록 좋다'로 읽히므로, 의존도를 축에 넣으면 많이 기댈수록 도형이 커 보이는 착시가 생긴다).
 * 상태 소유: 없음.
 */
import { Gauge, Footprints } from 'lucide-react';
import type { DependencyResult } from '../../domain/diagnosis';
import type { DependencyLevel } from '../../domain/types';
import { Badge, Card, CardTitle, cx } from '../ui/primitives';

export interface DependencyGradeCardProps {
  dependency: DependencyResult;
  levels: DependencyLevel[];
  /** NON_USER 등 보조 설명 */
  note?: string;
  /** 검증 테스트에서 이전 등급과 비교할 때 */
  previous?: DependencyResult;
}

const SEG: Record<DependencyLevel['tone'], string> = {
  emerald: 'bg-emerald-400/70',
  cyan: 'bg-cyan-400/70',
  amber: 'bg-amber-400/70',
  orange: 'bg-orange-400/70',
};

export function DependencyGradeCard({ dependency, levels, note, previous }: DependencyGradeCardProps) {
  const sorted = [...levels].sort((a, b) => a.max - b.max);
  const { level, score, evidence } = dependency;
  return (
    <Card aria-labelledby="dep-title">
      <CardTitle id="dep-title" icon={<Gauge className="h-4 w-4 text-cyan-300" aria-hidden />} aside={<Badge tone={level.tone}>{level.label}</Badge>}>
        AI 의존도
      </CardTitle>

      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-extrabold tabular-nums text-white">{score}</span>
        <span className="text-xs text-slate-400">/ 100 · 낮을수록 판단을 내가 쥐고 있어요</span>
      </div>
      {previous && previous.level.id !== level.id && (
        <p className="mt-1 text-xs text-slate-300">
          이전 측정: {previous.level.label}({previous.score}) → 지금: <b className="text-white">{level.label}({score})</b>
        </p>
      )}

      {/* 등급 눈금: 점수 위치를 표시 */}
      <div className="relative mt-3" aria-hidden>
        <div className="flex h-2 overflow-hidden rounded-full">
          {sorted.map((l, i) => {
            const prev = i === 0 ? 0 : sorted[i - 1].max;
            return <div key={l.id} className={cx(SEG[l.tone], l.id === level.id ? 'opacity-100' : 'opacity-30')} style={{ width: `${l.max - prev}%` }} />;
          })}
        </div>
        <div className="absolute -top-1 h-4 w-1 -translate-x-1/2 rounded bg-white shadow" style={{ left: `${Math.min(99, Math.max(1, score))}%` }} />
        <div className="mt-1 flex text-[10px] text-slate-500">
          {sorted.map((l, i) => {
            const prev = i === 0 ? 0 : sorted[i - 1].max;
            return (
              <span key={l.id} className={cx('truncate', l.id === level.id && 'font-bold text-slate-200')} style={{ width: `${l.max - prev}%` }}>
                {l.label}
              </span>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-200">{level.summary}</p>

      {evidence.length > 0 && (
        <div className="mt-3">
          <h3 className="mb-1 text-xs font-semibold text-slate-400">이렇게 답해서 나온 점수예요</h3>
          <ul className="space-y-1 text-xs text-slate-300">
            {evidence.slice(0, 3).map((e) => (
              <li key={e.questionId} className="flex gap-2">
                <span className="shrink-0 rounded bg-slate-800 px-1.5 text-[10px] font-semibold leading-5 text-slate-400">{e.step}</span>
                <span>{e.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-3 flex gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-sm text-cyan-50">
        <Footprints className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden />
        <p>
          <b className="text-cyan-200">다음 한 걸음 · </b>
          {level.nextStep}
        </p>
      </div>
      {note && <p className="mt-2 text-xs text-slate-400">{note}</p>}
      <p className="mt-2 text-[11px] text-slate-500">의존도는 5축과 따로 봐요. 많이 쓰는지보다 확인하며 쓰는지가 'AI 활용력'에 반영돼요.</p>
    </Card>
  );
}
