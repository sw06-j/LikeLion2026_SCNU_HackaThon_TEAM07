/**
 * SelfDiagnosisStep — 한 문항씩 보여 주고 응답을 모은다.
 * 상태 소유: 현재 문항 번호·임시 응답(draft)은 이 컴포넌트의 일시 상태. 마지막 응답과 함께 onComplete(answers) 로 한 번에 넘긴다.
 * 자가진단과 검증 테스트가 같은 컴포넌트를 쓴다.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { Answers, SurveyQuestion } from '../../domain/types';
import { ProgressBar, cx } from '../ui/primitives';

export interface SelfDiagnosisStepProps {
  questions: SurveyQuestion[];
  /** 다시 진단할 때 이전 응답을 표시해 둔다 (선택) */
  initialAnswers?: Answers;
  /** 진행 표시 앞에 붙는 이름 */
  label?: string;
  onComplete: (answers: Answers) => void;
}

export function SelfDiagnosisStep({ questions, initialAnswers, label = '자가진단', onComplete }: SelfDiagnosisStepProps) {
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<Answers>(initialAnswers ?? {});
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const q = questions[index];

  // 문항이 바뀌면 질문 제목으로 포커스 → 스크린리더가 새 질문을 읽는다
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [index]);

  if (!q) return <p className="text-sm text-slate-400">문항 데이터가 없어요. data/*.json 을 확인해 주세요.</p>;

  const choose = (optionId: string) => {
    const next = { ...draft, [q.id]: optionId };
    setDraft(next);
    if (index < questions.length - 1) setIndex(index + 1);
    else onComplete(next); // 대기·로딩 없이 바로 결과로
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-2xl sm:p-7">
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-cyan-300">
            {label} · Q{index + 1} {q.step}
          </span>
          <span className="tabular-nums">
            {index + 1} / {questions.length}
          </span>
        </div>
        <ProgressBar value={index + 1} max={questions.length} label={`${label} 진행`} />
      </div>

      <h2 ref={heading} tabIndex={-1} id={`q-${q.id}`} className="mb-1 text-lg font-bold leading-snug text-white outline-none sm:text-xl">
        {q.text}
      </h2>
      {q.hint && <p className="mb-4 text-xs text-slate-400">{q.hint}</p>}

      <div role="group" aria-labelledby={`q-${q.id}`} className={cx('space-y-2.5', !q.hint && 'mt-4')}>
        {q.options.map((o) => {
          const selected = draft[q.id] === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={selected}
              onClick={() => choose(o.id)}
              className={cx(
                'group flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300',
                selected ? 'border-cyan-400 bg-cyan-500/10' : 'border-slate-800 bg-slate-950/70 hover:border-cyan-400/60 hover:bg-cyan-950/20 active:bg-cyan-950/40'
              )}
            >
              <span>
                <span className="block text-sm font-semibold text-slate-100">{o.label}</span>
                {o.sub && <span className="mt-0.5 block text-xs text-slate-400">{o.sub}</span>}
              </span>
              {selected ? (
                <Check className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden />
              ) : (
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-cyan-300 motion-reduce:transition-none" aria-hidden />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-400 hover:text-slate-100 disabled:opacity-30"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> 이전 질문
        </button>
        <span className="text-[11px] text-slate-500">응답은 이 기기에만 저장돼요</span>
      </div>
    </div>
  );
}
