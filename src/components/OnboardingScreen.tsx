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
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import {
  AIDependencyGrade,
  CareerSurveyNumericPayload,
  LikertScore,
  RIASEC_KEYS,
  RIASEC_LABELS,
  STAT_KEYS,
  STAT_LABELS,
} from '../types/career';
import {
  LIKERT_SCALE_OPTIONS,
  STANDARD_SURVEY_ITEMS,
  SurveyResponseMap,
  deriveAiDependencyGrade,
  getTopRiasecCodes,
  runCareerSurveyPipeline,
} from '../utils/careerSurveyPipeline';

const GRADE_META: Record<
  AIDependencyGrade,
  { label: string; badgeClass: string }
> = {
  LOW: {
    label: '안전 (주도적 활용)',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  },
  MODERATE: {
    label: '양호 (균형형)',
    badgeClass: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  },
  HIGH: {
    label: '주의 (의존 경향)',
    badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
  CRITICAL: {
    label: '위험 (복붙 의존)',
    badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  },
};

export const OnboardingScreen: React.FC = () => {
  const setSurveyNumericPayload = useCareerStore(
    (s) => s.setSurveyNumericPayload
  );
  const setScreen = useCareerStore((s) => s.setScreen);

  const [step, setStep] = useState(0);
  const [responses, setResponses] = useState<SurveyResponseMap>({});
  const [payload, setPayload] = useState<CareerSurveyNumericPayload | null>(
    null
  );
  const [copiedJson, setCopiedJson] = useState(false);

  const currentItem = STANDARD_SURVEY_ITEMS[step];

  const handleSelectLikert = (score: LikertScore) => {
    const nextResponses: SurveyResponseMap = {
      ...responses,
      [currentItem.id]: score,
    };
    setResponses(nextResponses);

    if (step < STANDARD_SURVEY_ITEMS.length - 1) {
      setStep(step + 1);
    } else {
      // 파이프라인 실행 -> 설문 원문 없이 순수 수치 Payload만 생성 및 스토어 전달
      const numericPayload = runCareerSurveyPipeline(nextResponses);
      setPayload(numericPayload);
      setSurveyNumericPayload(numericPayload);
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

  const grade = payload
    ? deriveAiDependencyGrade(payload.aiDependencyScore)
    : 'MODERATE';
  const topCodes = payload ? getTopRiasecCodes(payload.riasec, 2) : [];

  const baseStatsRadarData = useMemo(() => {
    if (!payload) return [];
    return STAT_KEYS.map((key) => ({
      axis: STAT_LABELS[key],
      value: payload.baseStats[key],
      fullMark: 50,
    }));
  }, [payload]);

  const riasecRadarData = useMemo(() => {
    if (!payload) return [];
    return RIASEC_KEYS.map((key) => ({
      axis: RIASEC_LABELS[key],
      value: payload.riasec[key],
      fullMark: 100,
    }));
  }, [payload]);

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className={`w-full ${payload ? 'max-w-4xl' : 'max-w-2xl'} transition-all`}>
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Holland RIASEC · 리커트 5점 표준 진로 설문
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            AI에게 끌려가지 않는{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-amber-300 bg-clip-text text-transparent">
              진짜 내 스킬트리
            </span>
          </h1>
          <p className="mt-2.5 text-sm text-slate-400">
            표준 진로 설문({STANDARD_SURVEY_ITEMS.length}문항) 응답을 정규화하여
            순수 수치 벡터만 다음 단계로 전달합니다.
          </p>
        </div>

        {/* Question Card OR Numeric Result Card */}
        {!payload ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl">
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold text-cyan-300">
                  {currentItem.code}
                </span>
                <span>
                  {step + 1} / {STANDARD_SURVEY_ITEMS.length}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{
                    width: `${((step + 1) / STANDARD_SURVEY_ITEMS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-white leading-snug mb-6">
              {currentItem.prompt}
            </h2>

            {/* Standard 5-Point Likert Scale */}
            <div className="space-y-2.5">
              {LIKERT_SCALE_OPTIONS.map((opt) => {
                const isSelected = responses[currentItem.id] === opt.score;
                return (
                  <button
                    key={opt.score}
                    type="button"
                    onClick={() => handleSelectLikert(opt.score)}
                    className={`group flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-950/40 text-cyan-100'
                        : 'border-slate-800 bg-slate-950/70 hover:border-cyan-400/70 hover:bg-cyan-950/25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isSelected
                            ? 'bg-cyan-400 text-slate-950'
                            : 'bg-slate-800 text-slate-300 group-hover:bg-cyan-500/20 group-hover:text-cyan-300'
                        }`}
                      >
                        {opt.score}
                      </span>
                      <span className="text-sm font-semibold text-slate-100 group-hover:text-cyan-200">
                        {opt.label}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-slate-600 group-hover:text-cyan-400 transition-transform group-hover:translate-x-0.5" />
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep(Math.max(0, step - 1))}
                className="text-xs font-medium text-slate-400 hover:text-slate-200 disabled:opacity-30 cursor-pointer"
              >
                ← 이전 문항
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-medium text-slate-400 hover:text-cyan-300 underline underline-offset-4 cursor-pointer"
              >
                진단 건너뛰고 바로 진로 선택하기
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30">
                  <Brain className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    표준 진로 수치화 완료 ({topCodes.join('·')}형)
                  </h2>
                  <p className="text-xs text-slate-400">
                    설문 원문 없이 정규화된 수치 Payload만 하위 단계로 전달됩니다.
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${GRADE_META[grade].badgeClass}`}
              >
                {grade === 'CRITICAL' || grade === 'HIGH' ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                AI 의존도: {payload.aiDependencyScore}점 ({GRADE_META[grade].label})
              </span>
            </div>

            {/* 6-Axis Hexagon Radar Charts (Base Stats + Holland RIASEC) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Base Stats 6-Axis Radar */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    초기 6대 베이스 역량 (육각형 프로필)
                  </h3>
                  <span className="text-[11px] text-slate-400">0 ~ 50pt</span>
                </div>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart
                      cx="50%"
                      cy="50%"
                      outerRadius="70%"
                      data={baseStatsRadarData}
                    >
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis
                        dataKey="axis"
                        tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 50]}
                        tick={{ fill: '#64748b', fontSize: 9 }}
                        axisLine={false}
                      />
                      <Radar
                        name="초기 베이스 역량"
                        dataKey="value"
                        stroke="#22d3ee"
                        strokeWidth={2.5}
                        fill="#06b6d4"
                        fillOpacity={0.42}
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
                <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px]">
                  {STAT_KEYS.map((key) => (
                    <div
                      key={key}
                      className="flex items-center justify-between rounded-lg bg-slate-900/90 px-2 py-1 border border-slate-800"
                    >
                      <span className="text-slate-400 truncate">
                        {STAT_LABELS[key]}
                      </span>
                      <strong className="text-cyan-300 ml-1">
                        {payload.baseStats[key]}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Holland RIASEC 6-Axis Radar */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Holland RIASEC 표준 흥미 (육각형 프로필)
                  </h3>
                  <span className="text-[11px] text-slate-400">0 ~ 100pt</span>
                </div>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart
                      cx="50%"
                      cy="50%"
                      outerRadius="70%"
                      data={riasecRadarData}
                    >
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis
                        dataKey="axis"
                        tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        tick={{ fill: '#64748b', fontSize: 9 }}
                        axisLine={false}
                      />
                      <Radar
                        name="RIASEC 흥미"
                        dataKey="value"
                        stroke="#fbbf24"
                        strokeWidth={2.5}
                        fill="#f59e0b"
                        fillOpacity={0.35}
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
                <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px]">
                  {RIASEC_KEYS.map((key) => (
                    <div
                      key={key}
                      className="flex items-center justify-between rounded-lg bg-slate-900/90 px-2 py-1 border border-slate-800"
                    >
                      <span className="text-slate-400 truncate">
                        {RIASEC_LABELS[key]}
                      </span>
                      <strong className="text-amber-300 ml-1">
                        {payload.riasec[key]}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Numeric-Only Payload JSON Preview */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                  전달되는 순수 수치 Payload (JSON)
                </span>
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
                      <Copy className="w-3 h-3" /> JSON 복사
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto text-[11px] leading-relaxed text-cyan-200/90 font-mono">
                {JSON.stringify(payload, null, 2)}
              </pre>
            </div>

            <button
              type="button"
              onClick={() => setScreen('CAREER_SELECT')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              수치 프로필로 진로 선택하기
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
