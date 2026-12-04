import React, { useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Sparkles,
} from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import { CompassLogo } from './CompassLogo';
import {
  CareerSurveyNumericPayload,
  LikertScore,
  RIASEC_KEYS,
  RIASEC_LABELS,
} from '../types/career';
import {
  LIKERT_SCALE_OPTIONS,
  QUESTIONS_PER_PAGE,
  RIASEC_TYPE_PROFILES,
  STANDARD_SURVEY_ITEMS,
  SURVEY_INSTRUCTION,
  SURVEY_SOURCE_ATTRIBUTION,
  SurveyResponseMap,
  TOTAL_SURVEY_PAGES,
  analyzeHollandCode,
  isAllSameResponse,
  isSurveyComplete,
  runCareerSurveyPipeline,
} from '../utils/careerSurveyPipeline';

export const OnboardingScreen: React.FC = () => {
  const setSurveyNumericPayload = useCareerStore(
    (s) => s.setSurveyNumericPayload
  );
  const setScreen = useCareerStore((s) => s.setScreen);

  const [page, setPage] = useState(0); // 0 ~ 7 (총 8페이지, 페이지당 6문항)
  const [responses, setResponses] = useState<SurveyResponseMap>({});
  const [showSameScoreWarning, setShowSameScoreWarning] = useState(false);
  const [payload, setPayload] = useState<CareerSurveyNumericPayload | null>(
    null
  );
  const [copiedJson, setCopiedJson] = useState(false);

  const pageItems = useMemo(() => {
    const start = page * QUESTIONS_PER_PAGE;
    return STANDARD_SURVEY_ITEMS.slice(start, start + QUESTIONS_PER_PAGE);
  }, [page]);

  const answeredCount = useMemo(
    () =>
      STANDARD_SURVEY_ITEMS.filter((item) => responses[item.code] !== undefined)
        .length,
    [responses]
  );

  const isCurrentPageComplete = pageItems.every(
    (item) => responses[item.code] !== undefined
  );

  const handleSelectScore = (code: string, score: LikertScore) => {
    setResponses((prev) => ({ ...prev, [code]: score }));
    if (showSameScoreWarning) {
      setShowSameScoreWarning(false);
    }
  };

  const finalizeSurvey = (force = false) => {
    if (!isSurveyComplete(responses)) return;
    if (!force && isAllSameResponse(responses)) {
      setShowSameScoreWarning(true);
      return;
    }

    // 파이프라인 실행 -> 설문 원문 없이 정확히 6개 수치(R, I, A, S, E, C)만 생성 및 스토어 전달
    const numericPayload = runCareerSurveyPipeline(responses);
    setPayload(numericPayload);
    setSurveyNumericPayload(numericPayload);
  };

  const handleNextOrSubmit = () => {
    if (page < TOTAL_SURVEY_PAGES - 1) {
      setPage(page + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finalizeSurvey(false);
    }
  };

  const handleSkip = () => {
    setScreen('CAREER_SELECT');
  };

  const handleCopyPayload = async () => {
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard blocked fallback
    }
  };

  const analysis = useMemo(
    () => (payload ? analyzeHollandCode(payload, responses) : null),
    [payload, responses]
  );

  const riasecRadarData = useMemo(() => {
    if (!payload) return [];
    return RIASEC_KEYS.map((key) => ({
      axis: RIASEC_LABELS[key],
      value: payload[key],
      fullMark: 40,
    }));
  }, [payload]);

  return (
    <div className="compass-bg min-h-screen w-full text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl">
        {/* Brand Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4">
            <CompassLogo size="md" showSubtitle />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300 mb-3">
            <Sparkles className="w-3 h-3" />
            나침반 성향 진단 · 48문항
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            흔들리지 않는{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-amber-300 bg-clip-text text-transparent">
              나만의 진로 방위표
            </span>
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            {SURVEY_INSTRUCTION}
          </p>
        </div>

        {/* Survey Pages (8 pages x 6 items) OR Radar Result Card */}
        {!payload || !analysis ? (
          <div className="glass-panel rounded-3xl p-5 sm:p-7 shadow-2xl">
            {/* Progress Header */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold text-cyan-300">
                  진단 단계 {page + 1} / {TOTAL_SURVEY_PAGES}
                </span>
                <span>
                  응답 완료 {answeredCount} / {STANDARD_SURVEY_ITEMS.length}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{
                    width: `${(answeredCount / STANDARD_SURVEY_ITEMS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Scale Legend */}
            <div className="mb-4 hidden sm:grid grid-cols-5 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-center text-[11px] text-slate-400">
              {LIKERT_SCALE_OPTIONS.map((opt) => (
                <div key={opt.score}>
                  <strong className="text-slate-200">{opt.score}</strong> ·{' '}
                  {opt.shortLabel}
                </div>
              ))}
            </div>

            {/* 6 Questions for Current Page */}
            <div className="space-y-3.5">
              {pageItems.map((item) => {
                const selected = responses[item.code];
                return (
                  <div
                    key={item.code}
                    className={`rounded-xl border p-4 transition ${
                      selected !== undefined
                        ? 'border-cyan-500/40 bg-slate-950/80'
                        : 'border-slate-800 bg-slate-950/50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 mb-3">
                      <span className="inline-flex h-5 min-w-[2rem] items-center justify-center rounded-md bg-slate-800 px-1.5 text-[11px] font-bold text-cyan-300">
                        {item.displayOrder}
                      </span>
                      <p className="text-sm font-semibold text-slate-100 leading-snug">
                        {item.content}
                      </p>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5">
                      {LIKERT_SCALE_OPTIONS.map((opt) => {
                        const active = selected === opt.score;
                        return (
                          <button
                            key={opt.score}
                            type="button"
                            onClick={() =>
                              handleSelectScore(item.code, opt.score)
                            }
                            title={opt.label}
                            className={`flex flex-col items-center justify-center rounded-lg border py-2 px-1 text-center transition cursor-pointer ${
                              active
                                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 font-bold'
                                : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                            }`}
                          >
                            <span className="text-xs font-extrabold">
                              {opt.score}
                            </span>
                            <span className="mt-0.5 text-[10px] leading-tight hidden sm:block">
                              {opt.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Identical Score Warning */}
            {showSameScoreWarning && (
              <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-xs text-amber-200 space-y-2.5">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>
                    48문항 모두 같은 점수를 선택하셨습니다. 성의 있게 답했는지
                    다시 한 번 확인해 주세요.
                  </span>
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowSameScoreWarning(false)}
                    className="rounded-lg border border-amber-400/50 px-3 py-1.5 font-semibold text-amber-200 hover:bg-amber-500/15 cursor-pointer"
                  >
                    다시 점검하기
                  </button>
                  <button
                    type="button"
                    onClick={() => finalizeSurvey(true)}
                    className="rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    그래도 결과 보기
                  </button>
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage(Math.max(0, page - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  이전
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="text-xs font-medium text-slate-400 hover:text-cyan-300 underline underline-offset-4 cursor-pointer"
                >
                  진단 건너뛰기
                </button>
              </div>

              <button
                type="button"
                disabled={!isCurrentPageComplete}
                onClick={handleNextOrSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 disabled:opacity-35 transition cursor-pointer"
              >
                {page < TOTAL_SURVEY_PAGES - 1 ? (
                  <>
                    다음 페이지 ({page + 2}/{TOTAL_SURVEY_PAGES})
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    진단 결과 확인하기
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            {/* Result Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30">
                  <Brain className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    나의 성향 방위 · {analysis.hollandCode}{' '}
                    <span className="text-xs font-semibold text-cyan-300">
                      (주 유형 {analysis.primaryDisplayCode})
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    성향 방위표를 바탕으로 가장 잘 맞는 커리어 항로를 안내합니다.
                  </p>
                </div>
              </div>
            </div>

            {/* Exception Notices (Flat / Low Interest) */}
            {(analysis.isFlatProfile || analysis.isLowInterest) && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-3.5 text-xs text-amber-200 space-y-1">
                {analysis.isFlatProfile && (
                  <p className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                    최고점과 최저점 차이가 8점 미만으로, 흥미가 아직 뚜렷하지
                    않습니다. 코드는 참고용으로 활용해 주세요.
                  </p>
                )}
                {analysis.isLowInterest && (
                  <p className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                    최고점이 20점 이하로, 제시된 활동 전반에 흥미가 낮은 편입니다.
                  </p>
                )}
              </div>
            )}

            {/* 6-Axis Holland RIASEC Hexagon Radar Chart (8~40) */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  나의 6각 성향 나침반
                </h3>
                <span className="text-[11px] text-slate-400">40점 만점</span>
              </div>

              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="74%"
                    data={riasecRadarData}
                  >
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis
                      dataKey="axis"
                      tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 40]}
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      axisLine={false}
                    />
                    <Radar
                      name="RIASEC 점수"
                      dataKey="value"
                      stroke="#22d3ee"
                      strokeWidth={2.5}
                      fill="#06b6d4"
                      fillOpacity={0.4}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '0.75rem',
                        fontSize: '12px',
                        color: '#f1f5f9',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {RIASEC_KEYS.map((key) => {
                  const score = payload[key];
                  const isPrimary = analysis.rankedTypes
                    .slice(0, 2)
                    .includes(key);
                  return (
                    <div
                      key={key}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                        isPrimary
                          ? 'border-cyan-400/50 bg-cyan-950/30 text-cyan-100'
                          : 'border-slate-800 bg-slate-900/90 text-slate-300'
                      }`}
                    >
                      <span className="font-semibold">{RIASEC_LABELS[key]}</span>
                      <strong
                        className={
                          isPrimary ? 'text-cyan-300' : 'text-amber-300'
                        }
                      >
                        {score} / 40
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top 1~2 Type Descriptions & AI Era Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {analysis.rankedTypes.slice(0, 2).map((key, idx) => {
                const profile = RIASEC_TYPE_PROFILES[key];
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-white">
                        {idx + 1}순위 · {profile.name}
                      </span>
                      <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] font-bold text-cyan-300">
                        {payload[key]}점
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      <strong className="text-slate-300">키워드:</strong>{' '}
                      {profile.keywords}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {profile.favoriteActivities}
                    </p>
                    <div className="rounded-lg border border-amber-500/25 bg-amber-950/20 p-2.5 text-[11px] leading-relaxed text-amber-100/90">
                      <strong className="text-amber-300">AI 시대 포인트:</strong>{' '}
                      {profile.aiEraPoint}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Collapsible Raw Numeric Data Details */}
            <details className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 text-xs">
              <summary className="flex cursor-pointer list-none items-center justify-between text-slate-400 hover:text-slate-200">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                  진단 수치 데이터 보기
                </span>
                <span className="text-[11px] text-slate-500">펼치기</span>
              </summary>
              <div className="mt-3 border-t border-slate-800 pt-2.5">
                <div className="flex justify-end mb-1.5">
                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 hover:border-cyan-400 hover:text-cyan-200 transition cursor-pointer"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> 복사됨
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> 복사
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto text-xs leading-relaxed text-cyan-200/90 font-mono">
                  {JSON.stringify(payload, null, 2)}
                </pre>
              </div>
            </details>

            {/* Source Attribution */}
            <p className="text-[11px] text-slate-500 text-center">
              {SURVEY_SOURCE_ATTRIBUTION}
            </p>

            <button
              type="button"
              onClick={() => setScreen('CAREER_SELECT')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              나만의 커리어 항로 찾기
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
