/**
 * 역량 비교 (FN-04): 목표 직무 최소 기준(회색) 위에 현재 스탯(컬러) — 표와 레이더를 함께.
 * 부족한 축마다 '채우는 다음 노드'를 바로 고를 수 있게 한다.
 */
import { useMemo, useState } from 'react';
import { Crown, Target } from 'lucide-react';
import { AXES, DATA, GRAPH, axisLabel, nodeLabel } from '../../data';
import { compareRows, deficits } from '../../domain/stats';
import type { AxisId, JobDef } from '../../domain/types';
import { useCareer, useCurrentStats, useNodeStates } from '../../store/derived';
import { DiagnosisResultTable } from '../diagnosis/DiagnosisResultTable';
import { RadarLegend, RadarOrSpiderDiagram } from '../diagnosis/RadarOrSpiderDiagram';
import { Badge } from '../ui/primitives';

export function CompetencyPanel({ job, onSelectNode }: { job: JobDef; onSelectNode: (id: string) => void }) {
  const stats = useCurrentStats();
  const states = useNodeStates();
  const { view } = useCareer();
  const [highlight, setHighlight] = useState<AxisId | null>(null);
  const baseline = job.minBaseline!;
  const rows = compareRows(AXES, stats, baseline, DATA.axes.nearRange);
  const met = rows.filter((r) => r.current >= r.reference).length;
  const reached = job.root ? states.get(job.root) === 'reached' : false;

  // 부족한 축 TOP2 → 그 축을 가장 많이 올리는, 아직 끝내지 않은 노드 (지금 열린 노드 우선)
  const suggestions = useMemo(() => {
    const pool = [...(view?.visible ?? [])].filter((id) => GRAPH.nodes.get(id)?.kind === 'skill' && states.get(id) !== 'checked');
    return deficits(stats, baseline)
      .slice(0, 2)
      .map((d) => ({
        ...d,
        nodes: pool
          .filter((id) => (GRAPH.nodes.get(id)?.weight?.[d.axis] ?? 0) > 0)
          .sort((a, b) => (states.get(b) === 'available' ? 1 : 0) - (states.get(a) === 'available' ? 1 : 0) || (GRAPH.nodes.get(b)?.weight?.[d.axis] ?? 0) - (GRAPH.nodes.get(a)?.weight?.[d.axis] ?? 0))
          .slice(0, 2),
      }));
  }, [stats, baseline, view, states]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <h3 className="mr-1 flex items-center gap-1.5 text-sm font-bold text-white">
          <Target className="h-4 w-4 text-cyan-300" aria-hidden />
          {job.label} 기준
        </h3>
        <Badge tone={reached ? 'amber' : 'slate'}>
          {reached && <Crown className="h-3 w-3" aria-hidden />}트리 {reached ? '도달' : '진행 중'}
        </Badge>
        <Badge tone={met === AXES.length ? 'emerald' : 'slate'}>
          기준 충족 {met}/{AXES.length}축
        </Badge>
      </div>
      {reached && met < AXES.length && (
        <p className="text-xs text-slate-400">직무 노드에는 닿았지만 역량 기준은 아직이에요. 트리는 '무엇을 배웠나', 레이더는 '그 직무에 맞게 균형이 잡혔나'를 보여 줘요.</p>
      )}

      <RadarOrSpiderDiagram
        axes={AXES}
        reference={{ label: `${job.label} 최소 기준`, values: baseline }}
        current={{ label: '현재 역량', values: stats }}
        nearRange={DATA.axes.nearRange}
        highlightAxis={highlight}
        onHighlight={setHighlight}
        domainMax={100}
        ariaLabel={`${job.label} 최소 기준과 현재 역량 비교 레이더. ${AXES.length}축 중 ${met}축이 기준 이상`}
        describedBy="competency-table"
      />
      <RadarLegend referenceLabel={`${job.label} 최소 기준`} currentLabel="현재 역량 (진단 + 완료 노드)" />

      <DiagnosisResultTable
        id="competency-table"
        caption="서비스 참고 기준이에요. 자가진단과 직접 체크를 바탕으로 한 추정치예요."
        rows={rows}
        highlightAxis={highlight}
        onHighlight={setHighlight}
      />

      {suggestions.length > 0 && (
        <div>
          <h4 className="mb-2 text-xs font-semibold text-slate-400">부족한 축을 채우는 다음 노드</h4>
          <ul className="space-y-2">
            {suggestions.map((s) => (
              <li key={s.axis} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <b className="text-slate-100">{axisLabel(s.axis)}</b>
                  <span className="font-semibold text-amber-200">기준까지 {s.gap}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {s.nodes.length ? (
                    s.nodes.map((id) => (
                      <button key={id} type="button" onClick={() => onSelectNode(id)} className="min-h-9 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-100 hover:border-cyan-400">
                        {nodeLabel(id)} <span className="text-cyan-300">+{GRAPH.nodes.get(id)?.weight?.[s.axis]}</span>
                        {states.get(id) === 'locked' && <span className="ml-1 text-slate-500">(잠김)</span>}
                      </button>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">이 트리 안에서 더 올릴 노드가 없어요. 검증 테스트로 측정값을 갱신해 보세요.</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
