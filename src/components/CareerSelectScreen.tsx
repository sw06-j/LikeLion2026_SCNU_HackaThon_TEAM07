import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Compass,
  HelpCircle,
  KeyRound,
  Loader2,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import {
  CAREER_PRESET_CHIPS,
  MOCK_TREES,
  findMatchingMockTree,
} from '../data/mockTrees';
import { generateCareerTreeWithGemini } from '../services/llmTreeGenerator';
import { scoreCareerMatchByRiasec } from '../utils/careerSurveyPipeline';

export const CareerSelectScreen: React.FC = () => {
  const surveyNumericPayload = useCareerStore((s) => s.surveyNumericPayload);
  const loadTree = useCareerStore((s) => s.loadTree);
  const setScreen = useCareerStore((s) => s.setScreen);
  const geminiApiKey = useCareerStore((s) => s.geminiApiKey);
  const setGeminiApiKey = useCareerStore((s) => s.setGeminiApiKey);
  const isGeneratingTree = useCareerStore((s) => s.isGeneratingTree);
  const generationError = useCareerStore((s) => s.generationError);
  const setGeneratingTree = useCareerStore((s) => s.setGeneratingTree);

  const [query, setQuery] = useState('');
  const [preferredMode, setPreferredMode] = useState<'AUTO' | 'FIXED' | 'OPEN'>(
    'AUTO'
  );
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [showApiKeyBox, setShowApiKeyBox] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(geminiApiKey);

  // 표준 RIASEC 수치 벡터 간 코사인 유사도로 추천 직무 3가지 산출 (순수 수치 기반)
  const recommendedCards = useMemo(() => {
    const userRiasec = surveyNumericPayload?.riasec;
    const scored = CAREER_PRESET_CHIPS.map((chip) => ({
      ...chip,
      matchScore: userRiasec
        ? scoreCareerMatchByRiasec(userRiasec, chip.riasecProfile)
        : null,
    }));

    if (userRiasec) {
      scored.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    }

    return scored.slice(0, 3);
  }, [surveyNumericPayload]);

  const handleOpenPreset = (treeId: string) => {
    const tree = MOCK_TREES[treeId];
    if (!tree) return;
    loadTree(tree);
    setScreen('DASHBOARD');
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    // 1. Check high-quality built-in Mock Trees first (unless user explicitly wants OPEN on a FIXED mock? Keep fast & reliable!)
    const matchedMock = findMatchingMockTree(trimmed);
    if (matchedMock && (preferredMode === 'AUTO' || matchedMock.mode === preferredMode)) {
      loadTree(matchedMock);
      setScreen('DASHBOARD');
      return;
    }

    // 2. Check Server DB shared tree cache (0 LLM tokens!)
    const resolvedMode: 'FIXED' | 'OPEN' =
      preferredMode === 'AUTO'
        ? trimmed.length <= 3 && !trimmed.includes('사') && !trimmed.includes('자')
          ? 'OPEN'
          : 'FIXED'
        : preferredMode;

    setGeneratingTree(true, null);
    try {
      const cacheRes = await fetch(
        `/api/trees/search?q=${encodeURIComponent(trimmed)}&mode=${encodeURIComponent(preferredMode)}`
      ).catch(() => null);
      if (cacheRes && cacheRes.ok) {
        const cached = await cacheRes.json();
        if (cached?.found && cached?.tree) {
          loadTree(cached.tree);
          setGeneratingTree(false, null);
          setScreen('DASHBOARD');
          return;
        }
      }

      // 3. Cache miss -> Generate via 3-Stage Gemini Grounding Harness & persist to Server DB
      const generated = await generateCareerTreeWithGemini(
        trimmed,
        resolvedMode,
        geminiApiKey,
        surveyNumericPayload
      );

      // Save to shared server DB so future users load this career with 0 LLM tokens
      await fetch('/api/trees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, tree: generated }),
      }).catch(() => {});

      loadTree(generated);
      setGeneratingTree(false, null);
      setScreen('DASHBOARD');
    } catch (err) {
      setGeneratingTree(
        false,
        err instanceof Error ? err.message : '트리 생성 중 오류가 발생했습니다.'
      );
      if (!geminiApiKey) {
        setShowApiKeyBox(true);
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl space-y-6">
        {/* Top Row */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen('ONBOARDING')}
            className="text-xs font-medium text-slate-400 hover:text-cyan-300 transition cursor-pointer"
          >
            ← 자가진단 다시 하기
          </button>

          <button
            type="button"
            onClick={() => setShowApiKeyBox((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              geminiApiKey
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            {geminiApiKey ? 'Gemini API 연동됨' : 'AI 동적 생성 설정 (선택)'}
          </button>
        </div>

        {/* Collapsible Gemini API Key Box */}
        {showApiKeyBox && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">
                Gemini API Key (임의 직업 실시간 테크트리 생성용)
              </span>
              <span className="text-[11px] text-slate-400">
                브라우저 localStorage에만 저장됩니다
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKeyDraft}
                onChange={(e) => setApiKeyDraft(e.target.value)}
                placeholder="AIzaSy... (미입력 시 기본 제공 5개 직군 체험 가능)"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setGeminiApiKey(apiKeyDraft);
                  setShowApiKeyBox(false);
                }}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
              >
                저장
              </button>
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 mb-3">
              <Sparkles className="w-3.5 h-3.5" /> 전 직군 범용 테크트리
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              어떤 진로의 스킬트리를 열어볼까요?
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              구체적 직무(국어강사, 한식요리사, 웹개발자) 또는 모호한
              키워드(개발자, 교육)를 입력해보세요.
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="예: 국어강사, 웹 개발자, 개발자, 마케터, 바리스타..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isGeneratingTree || !query.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 disabled:opacity-40 transition cursor-pointer"
              >
                {isGeneratingTree ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    트리 생성 중...
                  </>
                ) : (
                  <>
                    테크트리 열기
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Mode Selector */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">트리 모드:</span>
              {(
                [
                  { id: 'AUTO', label: '자동 판별' },
                  { id: 'FIXED', label: '목표 지정형 (FIXED)' },
                  { id: 'OPEN', label: '진로 탐색형 (OPEN)' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPreferredMode(m.id)}
                  className={`rounded-lg border px-2.5 py-1 font-semibold transition cursor-pointer ${
                    preferredMode === m.id
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </form>

          {/* Error Banner */}
          {generationError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 p-3.5 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{generationError}</span>
            </div>
          )}

          {/* Universal Preset Chips */}
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2.5">
              바로 체험해볼 수 있는 대표 직군 (즉시 로딩)
            </div>
            <div className="flex flex-wrap gap-2">
              {CAREER_PRESET_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleOpenPreset(chip.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    chip.mode === 'OPEN'
                      ? 'border-violet-500/40 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400 hover:text-cyan-200'
                  }`}
                >
                  {chip.mode === 'OPEN' ? (
                    <Compass className="w-3.5 h-3.5 text-violet-300" />
                  ) : (
                    <Target className="w-3.5 h-3.5 text-cyan-400" />
                  )}
                  {chip.tag}
                </button>
              ))}
            </div>
          </div>

          {/* "진로가 아직 없어요" CTA */}
          <div className="border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={() => setShowRecommendations((v) => !v)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-200 hover:bg-amber-500/20 transition cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              진로가 아직 없어요 — 자가진단 기반 추천 직무 3가지 보기
            </button>

            {showRecommendations && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {recommendedCards.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleOpenPreset(card.id)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-left hover:border-amber-400/70 hover:bg-slate-900 transition cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          추천 #{idx + 1}
                          {card.matchScore !== null ? ` · 유사도 ${card.matchScore}%` : ''}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          {card.mode === 'OPEN' ? '탐색 모드' : '목표 지정'}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-white group-hover:text-amber-200">
                        {card.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {card.summary}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-xs font-bold text-cyan-300">
                      이 트리로 시작
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
