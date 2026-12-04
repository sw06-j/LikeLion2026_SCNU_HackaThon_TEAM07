import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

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
  scores: Record<'R' | 'I' | 'A' | 'S' | 'E' | 'C', number>;
  topDescriptions: Array<{ type: string; rank: number; name: string; keywords: string; likes: string; careers: string; aiPoint: string }>;
  recommendations: Array<{ id: string; name: string; hollandCode: string; aiImpact: string; requiredSkills: string; matchRate: number }>;
  warning: string | null;
  source: string;
}

const getToken = () => localStorage.getItem('token') ?? '';

export const OnboardingRIASECScreen: React.FC = () => {
  const setScreen = useCareerStore((state) => state.setScreen);
  const [questions, setQuestions] = useState<RIASECQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [page, setPage] = useState(0);
  const [instruction, setInstruction] = useState('설문지를 불러오는 중입니다.');
  const [source, setSource] = useState('');
  const [result, setResult] = useState<RIASECResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = await ensureDemoSession();
        const response = await fetch('/api/riasec/questions', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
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
  const currentPageAnswered = currentPage.length > 0 && currentPage.every((question) => answers[question.id] !== undefined);

  const chartData = useMemo(() => {
    if (!result) return [];
    const labels: Record<'R' | 'I' | 'A' | 'S' | 'E' | 'C', string> = {
      R: '현실형', I: '탐구형', A: '예술형',
      S: '사회형', E: '진취형', C: '관습형',
    };
    return (['R', 'I', 'A', 'S', 'E', 'C'] as const).map((type) => ({
      axis: labels[type], score: result.scores[type], fullMark: 40,
    }));
  }, [result]);

  const submit = async () => {
    if (!allAnswered) return;
    let token = getToken();
    try {
      token = await ensureDemoSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인이 필요합니다.');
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
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? '설문 채점에 실패했습니다.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '설문 채점에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const ensureDemoSession = async () => {
    const savedToken = getToken();
    if (savedToken) {
      const check = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${savedToken}` },
      });
      if (check.ok) return savedToken;
    }

    const credentials = { username: 'riasec_demo', password: 'Demo1234' };
    let response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...credentials, nickname: '데모 사용자' }),
      });
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.message ?? '데모 로그인을 완료하지 못했습니다.');
    localStorage.setItem('token', data.token);
    return data.token as string;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
        <div className="max-w-md rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
          <p className="text-sm text-rose-200">{error}</p>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen w-full bg-slate-950 text-slate-100 px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15">
              <Brain className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <p className="text-xs font-semibold text-cyan-300">RIASEC 홀랜드 코드</p>
              <h1 className="text-3xl font-extrabold text-white">{result.hollandCode}</h1>
            </div>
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

          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <h2 className="text-sm font-bold text-slate-200">RIASEC 흥미 유형 육각형 프로필</h2>
            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="axis" tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 600 }} />
                  <PolarRadiusAxis angle={30} domain={[8, 40]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} />
                  <Radar name="RIASEC 흥미 점수" dataKey="score" stroke="#22d3ee" strokeWidth={2.5} fill="#06b6d4" fillOpacity={0.42} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', color: '#f1f5f9' }} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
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
        <div className="mb-7 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" /> 진로희망설문 · RIASEC
          </div>
          <p className="text-sm text-slate-400">{instruction}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl">
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span>{page + 1} / {pages.length} 페이지</span>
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
                disabled={!currentPageAnswered}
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
