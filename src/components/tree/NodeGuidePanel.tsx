/**
 * 노드 상세 + AI 올바른 활용 가이드 (FN-05).
 * 템플릿: 개념 요약 / 피해야 할 사용법 / 올바른 프롬프트 템플릿 / 메타인지 점검 / 셀프 체크.
 * 상태 소유: 체크·자기 점검은 스토어(진행 상태), '복사됨' 표시만 이 컴포넌트의 일시 상태.
 */
import { useState } from 'react';
import { Check, CheckCircle2, Circle, Copy, Crown, Layers, Lightbulb, Lock, Sparkles, TriangleAlert } from 'lucide-react';
import { AXES, DATA, GRAPH, axisLabel, jobOfRoot, nodeLabel } from '../../data';
import { describe, hasAlternative } from '../../domain/conditions';
import { missingFor, unlockedBy, type NodeState } from '../../domain/graph';
import { useDiagnosisResult, useNodeStates } from '../../store/derived';
import { useAppStore } from '../../store/useAppStore';
import { Badge, Button, cx } from '../ui/primitives';

const STATE_TEXT: Record<NodeState, { label: string; tone: 'slate' | 'cyan' | 'emerald' | 'amber' }> = {
  locked: { label: '잠김', tone: 'slate' },
  available: { label: '열림 · 학습 가능', tone: 'cyan' },
  checked: { label: '학습 완료', tone: 'emerald' },
  reached: { label: '도달', tone: 'amber' },
};

export function NodeGuidePanel({ nodeId, onSelectNode }: { nodeId: string; onSelectNode?: (id: string) => void }) {
  const node = GRAPH.nodes.get(nodeId);
  const states = useNodeStates();
  const checked = useAppStore((s) => s.checked);
  const reflections = useAppStore((s) => s.reflections[nodeId]);
  const toggle = useAppStore((s) => s.toggleNode);
  const toggleReflection = useAppStore((s) => s.toggleReflection);
  const diagnosis = useDiagnosisResult();
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);

  if (!node) return <p className="p-4 text-sm text-slate-400">노드를 찾을 수 없어요. 트리에서 다시 골라 주세요.</p>;

  const state = states.get(nodeId) ?? 'locked';
  const meta = DATA.nodesMeta[nodeId];
  const cond = GRAPH.conditionOf.get(nodeId);
  const by = unlockedBy(GRAPH, states, nodeId);
  const missing = state === 'locked' ? missingFor(GRAPH, new Set(checked), nodeId) : [];
  const isSkill = node.kind === 'skill';
  const job = node.kind === 'job' ? jobOfRoot(nodeId) : undefined;
  const select = (id: string) => onSelectNode?.(id);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    setTimeout(() => setCopied(null), 2000);
  };

  const reflectionItems = meta ? [...meta.metacognitionCheck.map((q, i) => ({ key: `meta-${i}`, text: q, kind: '메타인지' })), { key: 'self', text: meta.selfCheck, kind: '셀프 체크' }] : [];
  const done = new Set(reflections ?? []);

  return (
    <article aria-labelledby={`node-${nodeId}`} className="space-y-4">
      <header>
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <Badge tone="slate">
            {node.kind === 'skill' ? <Circle className="h-3 w-3" aria-hidden /> : node.kind === 'job' ? <Crown className="h-3 w-3" aria-hidden /> : <Layers className="h-3 w-3" aria-hidden />}
            {node.kind === 'skill' ? '기술' : node.kind === 'job' ? '직무' : '단계'}
          </Badge>
          <Badge tone={STATE_TEXT[state].tone}>{STATE_TEXT[state].label}</Badge>
          {node.axis && <Badge tone="violet">{axisLabel(node.axis)}</Badge>}
        </div>
        <h3 id={`node-${nodeId}`} className="text-lg font-bold text-white">
          {node.label}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">{meta?.summary ?? node.description}</p>
      </header>

      {/* 조건과 '어떤 조합으로 열렸는지' */}
      {cond && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300">
          <div>
            <span className="font-semibold text-slate-400">조건 · </span>
            {describe(cond, nodeLabel)}
          </div>
          {by && hasAlternative(cond) && (
            <div className="mt-1 text-cyan-200">
              <span className="font-semibold">열린 조합 · </span>
              {by.map(nodeLabel).join(' + ')}
            </div>
          )}
        </div>
      )}

      {/* 행동 */}
      {isSkill && state !== 'locked' && (
        <Button variant={state === 'checked' ? 'secondary' : 'primary'} className="w-full" onClick={() => toggle(nodeId)} aria-pressed={state === 'checked'}>
          {state === 'checked' ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : <Circle className="h-4 w-4" aria-hidden />}
          {state === 'checked' ? '학습 완료됨 · 눌러서 해제' : '학습 완료로 표시'}
        </Button>
      )}
      {state === 'locked' && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Lock className="h-3.5 w-3.5" aria-hidden /> {isSkill ? '먼저 끝낼 노드' : '자동으로 켜지는 노드예요. 남은 노드'}
          </p>
          {missing.length ? (
            <ol className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
              {missing.map((id, i) => (
                <li key={id} className="flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden className="text-slate-600">→</span>}
                  <button type="button" onClick={() => select(id)} className="min-h-8 rounded-md border border-slate-700 bg-slate-950 px-2 text-slate-100 hover:border-cyan-400">
                    {nodeLabel(id)}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-1 text-xs text-slate-400">조건을 확인하는 중이에요.</p>
          )}
        </div>
      )}
      {!isSkill && state === 'reached' && (
        <p className="flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-100">
          <Sparkles className="h-4 w-4 text-amber-300" aria-hidden /> 조건을 채워 자동으로 켜졌어요{job ? '. 역량 기준까지 채웠는지는 역량 비교에서 확인해요.' : '.'}
        </p>
      )}

      {/* 완료 시 오르는 축 */}
      {node.weight && (
        <div>
          <h4 className="mb-1.5 text-xs font-semibold text-slate-400">완료하면 오르는 역량</h4>
          <div className="flex flex-wrap gap-1.5">
            {AXES.filter((a) => (node.weight?.[a.id] ?? 0) > 0).map((a) => (
              <span key={a.id} className={cx('rounded-lg border px-2 py-1 text-xs', state === 'checked' ? 'border-cyan-500/40 bg-cyan-950/40 text-cyan-100' : 'border-slate-700 bg-slate-800/70 text-slate-300')}>
                {a.label} <b className="text-cyan-300">+{node.weight?.[a.id]}</b>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* AI 활용 가이드 */}
      {meta && (
        <section aria-label="AI 활용 가이드" className="space-y-3">
          <div className="rounded-xl border border-orange-500/30 bg-orange-950/20 p-3">
            <h4 className="mb-1 flex items-center gap-1.5 text-xs font-bold text-orange-200">
              <TriangleAlert className="h-3.5 w-3.5" aria-hidden /> 이렇게 쓰면 놓치는 것
            </h4>
            {meta.badPatterns.map((b) => (
              <p key={b} className="text-xs leading-relaxed text-orange-50/90">
                {b}
              </p>
            ))}
          </div>

          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3">
            <div className="mb-1 flex items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden /> 이렇게 물어보세요
              </h4>
              <button
                type="button"
                onClick={() => copy(meta.goodPromptTemplate)}
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/20"
              >
                {copied === 'ok' ? <Check className="h-3 w-3" aria-hidden /> : <Copy className="h-3 w-3" aria-hidden />}
                {copied === 'ok' ? '복사됨' : '템플릿 복사'}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-emerald-50">
              <Template text={meta.goodPromptTemplate} />
            </p>
            {copied === 'fail' && <p className="mt-1 text-[11px] text-amber-200">복사하지 못했어요. 문장을 길게 눌러 선택해 주세요.</p>}
            <p className="mt-1.5 text-[11px] text-emerald-200/70">{'{ }'} 안을 내 상황으로 바꿔 쓰세요.</p>
          </div>

          {diagnosis && (
            <p className="flex gap-1.5 text-xs text-slate-400">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden />
              <span>
                내 AI 사용 방식은 <b className="text-slate-200">{diagnosis.dependency.level.label}</b>이에요. {diagnosis.dependency.level.nextStep}
              </span>
            </p>
          )}

          <fieldset className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <legend className="px-1 text-xs font-bold text-slate-300">
              스스로 점검 {done.size}/{reflectionItems.length}
            </legend>
            <ul className="space-y-1.5">
              {reflectionItems.map((item) => (
                <li key={item.key}>
                  <label className="flex min-h-10 cursor-pointer items-start gap-2.5 rounded-lg p-1.5 text-xs text-slate-200 hover:bg-slate-900">
                    <input
                      type="checkbox"
                      checked={done.has(item.key)}
                      onChange={() => toggleReflection(nodeId, item.key)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
                    />
                    <span>
                      <span className="mr-1 rounded bg-slate-800 px-1 text-[10px] font-semibold text-slate-400">{item.kind}</span>
                      {item.text}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-[11px] text-slate-500">점검을 모두 마친 노드는 티어 조건(자기 점검)에 반영돼요.</p>
          </fieldset>
        </section>
      )}
    </article>
  );
}

/** {자리표시자} 를 강조해서 보여 준다 */
function Template({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\{[^}]+\})/g).map((part, i) =>
        part.startsWith('{') ? (
          <mark key={i} className="rounded bg-emerald-400/20 px-0.5 font-semibold text-emerald-100">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
