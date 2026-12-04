import { History } from 'lucide-react';
import { DATA } from '../data';
import { SelfDiagnosisStep } from '../components/diagnosis/SelfDiagnosisStep';
import { useAppStore } from '../store/useAppStore';

export function DiagnosisScreen() {
  const previous = useAppStore((s) => s.diagnosis);
  const complete = useAppStore((s) => s.completeDiagnosis);
  const setScreen = useAppStore((s) => s.setScreen);
  const count = DATA.diagnosis.questions.length;

  return (
    <main className="mx-auto w-full max-w-2xl px-3 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 text-center">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
          AI 시대 진로 테크트리 & 역량 시각화
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
          AI를 쓰되,{' '}
          <span className="bg-gradient-to-r from-cyan-400 to-amber-300 bg-clip-text text-transparent">판단은 내가 하는</span> 스킬트리
        </h1>
        <p className="mt-2.5 text-sm text-slate-400">
          {count}개 질문으로 5축 역량과 AI 사용 방식을 확인해요. 마지막 답을 고르면 바로 결과가 나와요.
        </p>
      </div>

      {previous && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs text-slate-300">
          <span className="flex items-center gap-1.5">
            <History className="h-4 w-4 text-slate-400" aria-hidden />
            이전 진단 결과가 있어요. 다시 진단하면 결과가 바뀌고, 체크한 노드는 그대로 남아요.
          </span>
          <button type="button" onClick={() => setScreen('result')} className="min-h-9 rounded-lg px-2 font-semibold text-cyan-300 hover:bg-cyan-500/10">
            이전 결과 보기
          </button>
        </div>
      )}

      <SelfDiagnosisStep questions={DATA.diagnosis.questions} initialAnswers={previous?.answers} onComplete={complete} />
    </main>
  );
}
