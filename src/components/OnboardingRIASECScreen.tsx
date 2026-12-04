import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import { useAuthStore } from '../store/useAuthStore';
import { AccountMenu } from './AccountMenu';
import { Mascot } from './Mascot';
import { SCREEN_LINE, STATE_LINE, riasecResultLine } from '../data/mascotLines';
import { characterById } from '../characters/characters';
import { LearningCharacter } from './character/LearningCharacter';
import { CharacterPickerModal } from './character/CharacterPickerModal';
import { riasecScoresFromAnswers } from '../utils/riasecScores';

interface RIASECOption {
  label: string;
  score: number;
}

interface RIASECQuestion {
  id: number;
  code: string;
  step: number;
  type: 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
  prompt: string;
  options: RIASECOption[];
}

interface RIASECResult {
  sessionId: string;
  hollandCode: string;
  topDescriptions: Array<{ type: string; rank: number; name: string; keywords: string; likes: string; careers: string; aiPoint: string }>;
  recommendations: Array<{ id: string; name: string; hollandCode: string; aiImpact: string; requiredSkills: string; matchRate: number }>;
  warning: string | null;
  source: string;
}

const getToken = () => localStorage.getItem('token') ?? '';

export const OnboardingRIASECScreen: React.FC = () => {
  const setScreen = useCareerStore((state) => state.setScreen);
  const setSurveyNumericPayload = useCareerStore((state) => state.setSurveyNumericPayload);
  const [questions, setQuestions] = useState<RIASECQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [page, setPage] = useState(0);
  const [instruction, setInstruction] = useState('설문지를 불러오는 중입니다.');
  const [source, setSource] = useState('');
  const [result, setResult] = useState<RIASECResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const character = characterById(useCareerStore((state) => state.characterId));

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = getToken();
        const response = await fetch('/api/riasec/questions', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        // 토큰 만료·무효 → 로그인 화면으로
        if (response.status === 401) return useAuthStore.getState().expire();
        const data = await response.json();
        if (!response.ok) throw new Error(data.message ?? '설문지를 불러오지 못했습니다.');
        setQuestions(data.questions);
        setInstruction(data.instruction);
        setSource(data.source);
      } catch (err) {
        setError(err instanceof Error ? err.message : '설문지를 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const pages = useMemo(() => {
    const resultPages: RIASECQuestion[][] = [];
    for (let index = 0; index < questions.length; index += 6) {
      resultPages.push(questions.slice(index, index + 6));
    }
    return resultPages;
  }, [questions]);

  const currentPage = pages[page] ?? [];
  const allAnswered = questions.length === 48 && Object.keys(answers).length === 48;

  const submit = async () => {
    if (!allAnswered) return;
    const token = getToken();
    if (!token) {
      setError('설문 결과를 사용자 계정에 저장하려면 로그인이 필요합니다.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/riasec/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          answers: questions.map((question) => ({
            questionId: question.id,
            score: answers[question.id],
          })),
        }),
      });
      if (response.status === 401) return useAuthStore.getState().expire();
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? '설문 채점에 실패했습니다.');
      setResult(data);
      // 6개 유형 점수(8~40)를 대시보드 기본 스탯·추천 일치도에 연결
      setSurveyNumericPayload(riasecScoresFromAnswers(questions, answers));
    } catch (err) {
      setError(err instanceof Error ? err.message : '설문 채점에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center" role="status" aria-live="polite">
        <Mascot size="sm" message={STATE_LINE.loading} bubble="side" />
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
        <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
          <Mascot size="sm" mood="worried" message={STATE_LINE.error} />
          <p className="text-sm text-rose-200">{error}</p>
        </div>
      </div>
    );
  }

  if (result) {
    const resultLine = riasecResultLine(result.hollandCode, result.warning);
    return (
      <div className="min-h-screen w-full bg-slate-950 text-slate-100 px-4 py-10">
        <div className="mx-auto mb-4 flex max-w-3xl justify-end">
          <AccountMenu />
        </div>
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-4 border-b border-slate-800 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15">
              <Brain className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <p className="text-xs font-semibold text-cyan-300">RIASEC 홀랜드 코드</p>
              <h1 className="text-3xl font-extrabold text-white">{result.hollandCode}</h1>
            </div>
            <Mascot size="md" mood={resultLine.mood} message={resultLine.message} bubble="side" className="w-full sm:ml-auto sm:w-auto" />
          </div>

          {result.warning && (
            <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              {result.warning}
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {result.topDescriptions.map((description) => (
              <div key={description.type} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs font-bold text-cyan-300">주 유형 {description.rank}위 · {description.type} {description.name}</p>
                <p className="mt-2 text-sm text-slate-200"><strong>특성:</strong> {description.keywords}</p>
                <p className="mt-1 text-sm text-slate-400"><strong>좋아하는 일:</strong> {description.likes}</p>
                <p className="mt-1 text-sm text-slate-400"><strong>AI 시대 포인트:</strong> {description.aiPoint}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h2 className="mb-3 text-sm font-bold text-slate-200">추천 진로</h2>
            <div className="space-y-2">
              {result.recommendations.map((career) => (
                <div key={career.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div>
                    <p className="text-sm font-bold text-white">{career.name}</p>
                    <p className="mt-1 text-xs text-slate-400">{career.hollandCode} · 일치도 {career.matchRate}% · {career.aiImpact}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-cyan-400" />
                </div>
              ))}
            </div>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-slate-500">{result.source}</p>

          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-xs font-bold text-slate-300">함께할 학습 캐릭터</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-peach/70 hover:bg-peach/10 transition cursor-pointer"
              >
                바꾸기
              </button>
            </div>
            <LearningCharacter
              character={character}
              size="sm"
              onClick={() => setPickerOpen(true)}
              ariaLabel={`학습 캐릭터 ${character.name} · ${character.subtitle} (눌러서 바꾸기)`}
            />
          </div>
          <CharacterPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} />

          <button
            type="button"
            onClick={() => setScreen('CAREER_SELECT')}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3.5 text-sm font-extrabold text-slate-950"
          >
            <CheckCircle2 className="h-4 w-4" /> 진로 선택 및 테크트리 시작하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-4 flex justify-end">
          <AccountMenu />
        </div>
        <div className="mb-7 flex flex-col items-center text-center">
          {page === 0 && (
            <Mascot size="md" message={SCREEN_LINE.riasecIntro(questions.length)} className="mb-4" />
          )}
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" /> 진로희망설문 · RIASEC
          </div>
          <p className="text-sm text-slate-400">{instruction}</p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl">
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-2">
                {page > 0 && <Mascot size="sm" outlined={false} />}
                {page + 1} / {pages.length} 페이지
              </span>
              <span>{Object.keys(answers).length} / 48 응답</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-cyan-400 transition-all" style={{ width: `${((page + 1) / Math.max(1, pages.length)) * 100}%` }} />
            </div>
          </div>

          <div className="space-y-7">
            {currentPage.map((question) => (
              <div key={question.id}>
                <p className="mb-3 text-sm font-bold text-white">{question.step}. {question.prompt}</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                  {question.options.map((option) => (
                    <button
                      key={option.score}
                      type="button"
                      onClick={() => setAnswers((current) => ({ ...current, [question.id]: option.score }))}
                      className={`rounded-lg border px-2 py-3 text-xs transition ${answers[question.id] === option.score ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500'}`}
                    >
                      {option.score}<br /><span className="mt-1 block text-[10px]">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {error && <p className="mt-5 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-200">{error}</p>}

          <div className="mt-7 flex items-center justify-between">
            <button type="button" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))} className="text-xs text-slate-400 disabled:opacity-30">← 이전</button>
            {page < pages.length - 1 ? (
              <button
                type="button"
                disabled={currentPage.some((question) => answers[question.id] === undefined)}
                onClick={() => setPage((value) => value + 1)}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
              >다음 →</button>
            ) : (
              <button
                type="button"
                disabled={!allAnswered || submitting}
                onClick={() => void submit()}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />} 설문 제출
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
