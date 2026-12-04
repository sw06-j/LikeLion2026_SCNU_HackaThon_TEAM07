import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import {
  AIDependencyGrade,
  DiagnosticResult,
  STAT_KEYS,
  STAT_LABELS,
  Stats,
} from '../types/career';

interface QuestionOption {
  label: string;
  sub: string;
  statsDelta: Partial<Stats>;
  aiDependencyDelta: number;
  interestTag?: string;
}

interface Question {
  id: string;
  stepLabel: string;
  prompt: string;
  options: QuestionOption[];
}

const QUESTIONS: Question[] = [
  {
    id: 'q1',
    stepLabel: 'Q1 · 기초 학습 수준',
    prompt: '관심 분야의 기초 개념을 책이나 자료 없이 남에게 설명할 수 있나요?',
    options: [
      {
        label: '아직 용어부터 낯설고 처음 시작하는 단계예요',
        sub: '기초 이론부터 차근차근 쌓아가는 단계',
        statsDelta: { theory: 10, practice: 8 },
        aiDependencyDelta: 10,
      },
      {
        label: '핵심 개념은 알지만 실전에 적용하면 자주 막혀요',
        sub: '이론과 실무를 연결할 훈련이 필요한 단계',
        statsDelta: { theory: 18, practice: 14, problemSolving: 12 },
        aiDependencyDelta: 5,
      },
      {
        label: '기본 원리를 이해하고 작은 결과물을 직접 만들어봤어요',
        sub: '기초 위에 응용과 협업 역량을 확장할 단계',
        statsDelta: { theory: 24, practice: 24, problemSolving: 20 },
        aiDependencyDelta: 0,
      },
    ],
  },
  {
    id: 'q2',
    stepLabel: 'Q2 · AI 활용 습관',
    prompt: '과제나 업무 중 막히는 문제가 생기면 AI에게 어떻게 질문하나요?',
    options: [
      {
        label: '"정답/코드/완성본 전체 만들어줘"라고 바로 복붙해요',
        sub: 'AI 의존도가 높아 기초 실력이 정체되기 쉬운 패턴',
        statsDelta: { aiLiteracy: 10, problemSolving: 6 },
        aiDependencyDelta: 40,
      },
      {
        label: 'AI가 준 답을 읽어보고 필요한 부분만 수정해서 써요',
        sub: '보통 수준의 활용, 검증 습관을 더하면 좋아요',
        statsDelta: { aiLiteracy: 18, problemSolving: 14 },
        aiDependencyDelta: 20,
      },
      {
        label: '내가 먼저 초안을 만들고 AI에게 반례·피드백·힌트만 물어요',
        sub: '사고력을 확장하는 이상적인 AI 협업 패턴',
        statsDelta: { aiLiteracy: 28, problemSolving: 22, creativity: 16 },
        aiDependencyDelta: 5,
      },
    ],
  },
  {
    id: 'q3',
    stepLabel: 'Q3 · 문제 해결 태도',
    prompt: 'AI가 알려준 해결책이 예상과 다르게 동작하거나 틀렸을 때 어떻게 하나요?',
    options: [
      {
        label: '"다시 고쳐줘"만 반복해서 입력하다가 포기해요',
        sub: '원인 파악 없이 AI에 끌려가는 패턴',
        statsDelta: { problemSolving: 8, theory: 8 },
        aiDependencyDelta: 35,
      },
      {
        label: '에러나 이상한 지점을 검색해보며 원인을 찾아보려 해요',
        sub: '스스로 디버깅·검증하려는 좋은 습관',
        statsDelta: { problemSolving: 18, theory: 14, practice: 12 },
        aiDependencyDelta: 12,
      },
      {
        label: '가설을 세우고 단계별로 검증한 뒤, 구체적 맥락을 주어 재질문해요',
        sub: '문제를 구조화하는 상위 문제 해결 역량',
        statsDelta: { problemSolving: 26, aiLiteracy: 20, creativity: 14 },
        aiDependencyDelta: 5,
      },
    ],
  },
  {
    id: 'q4',
    stepLabel: 'Q4 · 소통 및 응용 성향',
    prompt: '새로 배운 지식이나 기술을 내 것으로 만들 때 가장 선호하는 방식은?',
    options: [
      {
        label: '정리된 강의나 교재를 체계적으로 정리하며 암기·이해하기',
        sub: '구조적 이해와 탄탄한 이론 정리에 강점',
        statsDelta: { theory: 16, communication: 12 },
        aiDependencyDelta: 5,
      },
      {
        label: '직접 손으로 부딪혀 결과물을 만들고 시행착오 겪기',
        sub: '실무 숙련도와 현장 감각 습득에 강점',
        statsDelta: { practice: 18, creativity: 16 },
        aiDependencyDelta: 5,
      },
      {
        label: '다른 사람에게 설명하거나 토론하며 피드백 주고받기',
        sub: '소통/전달력과 협업 리더십에 강점',
        statsDelta: { communication: 24, creativity: 14 },
        aiDependencyDelta: 0,
      },
    ],
  },
  {
    id: 'q5',
    stepLabel: 'Q5 · 관심 영역 탐색',
    prompt: '가장 흥미롭거나 도전해보고 싶은 활동 분야는 무엇인가요?',
    options: [
      {
        label: '지식을 쉽게 구조화해 누군가를 가르치고 성장시키기',
        sub: '교육·강의·콘텐츠 설계 분야',
        statsDelta: { communication: 16, theory: 10 },
        aiDependencyDelta: 0,
        interestTag: 'education',
      },
      {
        label: '소프트웨어·웹·데이터를 다뤄 디지털 서비스를 직접 만들기',
        sub: 'IT·개발·AI 서비스 분야',
        statsDelta: { practice: 14, problemSolving: 12 },
        aiDependencyDelta: 0,
        interestTag: 'tech',
      },
      {
        label: '손기술과 감각을 살려 맛있는 음식이나 물리적 창작물 만들기',
        sub: '조리·외식·크래프트 분야',
        statsDelta: { practice: 16, creativity: 14 },
        aiDependencyDelta: 0,
        interestTag: 'culinary',
      },
      {
        label: '법령·제도와 공공 데이터를 기반으로 사회 질서와 행정 운영하기',
        sub: '공공·행정·정책 분야',
        statsDelta: { theory: 16, communication: 10 },
        aiDependencyDelta: 0,
        interestTag: 'public',
      },
    ],
  },
];

function computeDiagnostic(answers: Record<string, number>): DiagnosticResult {
  const baseStats: Stats = {
    theory: 8,
    practice: 8,
    problemSolving: 8,
    creativity: 8,
    communication: 8,
    aiLiteracy: 8,
  };

  let aiDepScore = 0;
  const interests: string[] = [];

  for (const q of QUESTIONS) {
    const idx = answers[q.id];
    if (idx === undefined) continue;
    const opt = q.options[idx];
    if (!opt) continue;

    for (const key of STAT_KEYS) {
      baseStats[key] = Math.min(
        45,
        baseStats[key] + (opt.statsDelta[key] ?? 0)
      );
    }
    aiDepScore += opt.aiDependencyDelta;
    if (opt.interestTag) {
      interests.push(opt.interestTag);
    }
  }

  aiDepScore = Math.min(100, Math.max(5, aiDepScore));

  let grade: AIDependencyGrade = 'LOW';
  let summary =
    'AI를 사고력 확장 도구로 건강하게 활용하고 있습니다. 상위 테크트리로 빠르게 도약할 준비가 되었어요!';

  if (aiDepScore >= 70) {
    grade = 'CRITICAL';
    summary =
      'AI 복붙 의존도가 매우 높습니다! 기초 스킬을 건너뛰면 실무에서 한계에 부딪힐 수 있으니, 각 리프 노드의 "올바른 AI 가이드"부터 실천해보세요.';
  } else if (aiDepScore >= 45) {
    grade = 'HIGH';
    summary =
      'AI에 정답을 바로 맡기는 습관이 감지됩니다. 스스로 초안을 만든 뒤 AI에게 반례와 힌트를 묻는 방식으로 전환해보세요.';
  } else if (aiDepScore >= 25) {
    grade = 'MODERATE';
    summary =
      '균형 잡힌 AI 활용 단계입니다. 기초 리프 노드를 하나씩 검증하며 상위 역량을 해금해보세요.';
  }

  return {
    baseStats,
    aiDependencyScore: aiDepScore,
    aiDependencyGrade: grade,
    interests,
    summary,
  };
}

const GRADE_META: Record<
  AIDependencyGrade,
  { label: string; colorClass: string; badgeClass: string }
> = {
  LOW: {
    label: '안전 (주도적 활용)',
    colorClass: 'text-emerald-300',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  },
  MODERATE: {
    label: '양호 (균형형)',
    colorClass: 'text-cyan-300',
    badgeClass: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  },
  HIGH: {
    label: '주의 (의존 경향)',
    colorClass: 'text-amber-300',
    badgeClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
  CRITICAL: {
    label: '위험 (복붙 의존)',
    colorClass: 'text-rose-300',
    badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  },
};

export const OnboardingScreen: React.FC = () => {
  const setDiagnostic = useCareerStore((s) => s.setDiagnostic);
  const setScreen = useCareerStore((s) => s.setScreen);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<DiagnosticResult | null>(null);

  const currentQuestion = QUESTIONS[step];

  const handleSelectOption = (optionIdx: number) => {
    const nextAnswers = { ...answers, [currentQuestion.id]: optionIdx };
    setAnswers(nextAnswers);

    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      const computed = computeDiagnostic(nextAnswers);
      setResult(computed);
      setDiagnostic(computed);
    }
  };

  const handleSkip = () => {
    setScreen('CAREER_SELECT');
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            AI 시대 진로 테크트리 & 역량 시각화
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            AI에게 끌려가지 않는{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-amber-300 bg-clip-text text-transparent">
              진짜 내 스킬트리
            </span>
          </h1>
          <p className="mt-2.5 text-sm text-slate-400">
            5개의 간단한 질문으로 현재 베이스 역량과 AI 의존도를 진단해드려요.
          </p>
        </div>

        {/* Question Card OR Result Card */}
        {!result ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl">
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold text-cyan-300">
                  {currentQuestion.stepLabel}
                </span>
                <span>
                  {step + 1} / {QUESTIONS.length}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{
                    width: `${((step + 1) / QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-white leading-snug mb-5">
              {currentQuestion.prompt}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className="group flex w-full items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-left transition-all hover:border-cyan-400/70 hover:bg-cyan-950/25 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-100 group-hover:text-cyan-200">
                      {opt.label}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{opt.sub}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-slate-600 group-hover:text-cyan-400 mt-1 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep(Math.max(0, step - 1))}
                className="text-xs font-medium text-slate-400 hover:text-slate-200 disabled:opacity-30 cursor-pointer"
              >
                ← 이전 질문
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
                    자가진단 완료
                  </h2>
                  <p className="text-xs text-slate-400">
                    산출된 베이스 스탯이 레이더 차트에 자동 반영됩니다.
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${GRADE_META[result.aiDependencyGrade].badgeClass}`}
              >
                {result.aiDependencyGrade === 'CRITICAL' ||
                result.aiDependencyGrade === 'HIGH' ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                AI 의존도: {GRADE_META[result.aiDependencyGrade].label} (
                {result.aiDependencyScore}점)
              </span>
            </div>

            <p className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm leading-relaxed text-slate-200">
              {result.summary}
            </p>

            {/* Base Stats Grid */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                나의 초기 6대 베이스 역량
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {STAT_KEYS.map((key) => (
                  <div
                    key={key}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-300 font-medium">
                        {STAT_LABELS[key]}
                      </span>
                      <span className="font-bold text-cyan-300">
                        {result.baseStats[key]}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{ width: `${result.baseStats[key]}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setScreen('CAREER_SELECT')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              진로 선택 및 테크트리 시작하기
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
