import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Copy,
  Crown,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  Lock,
  Radar,
  RotateCcw,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useCareerStore } from '../store/useCareerStore';
import {
  BookRecommendation,
  LEAF_CATEGORY_LABELS,
  STAT_KEYS,
  STAT_LABELS,
} from '../types/career';
import {
  areCompositeConditionsMet,
  isNodeActive,
} from '../utils/evaluateTree';
import { getStudyResourcesForNode } from '../data/studyResources';

const COVER_TONE_CLASSES: Record<
  NonNullable<BookRecommendation['coverTone']>,
  string
> = {
  cyan: 'from-cyan-600 via-sky-700 to-slate-900 border-cyan-400/50',
  amber: 'from-amber-500 via-orange-600 to-slate-900 border-amber-400/50',
  emerald: 'from-emerald-600 via-teal-700 to-slate-900 border-emerald-400/50',
  violet: 'from-violet-600 via-indigo-700 to-slate-900 border-violet-400/50',
  rose: 'from-rose-600 via-pink-700 to-slate-900 border-rose-400/50',
  blue: 'from-blue-600 via-indigo-700 to-slate-900 border-blue-400/50',
};

const BookCoverThumb: React.FC<{ book: BookRecommendation }> = ({ book }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const toneClass = COVER_TONE_CLASSES[book.coverTone ?? 'cyan'];

  if (book.coverUrl && !imgFailed) {
    return (
      <img
        src={book.coverUrl}
        alt={book.title}
        onError={() => setImgFailed(true)}
        className="h-20 w-14 shrink-0 rounded-md object-cover border border-slate-700 shadow-md"
      />
    );
  }

  return (
    <div
      className={`relative flex h-20 w-14 shrink-0 flex-col justify-between overflow-hidden rounded-md border bg-gradient-to-br p-1.5 shadow-md ${toneClass}`}
    >
      {/* Book spine highlight */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-black/35 border-r border-white/15" />
      <span className="pl-1.5 text-[7px] font-bold uppercase tracking-wider text-white/80">
        BOOK
      </span>
      <span className="pl-1.5 text-[9px] font-extrabold leading-tight text-white line-clamp-3">
        {book.title}
      </span>
      <span className="pl-1.5 text-[7px] text-white/75 truncate">
        {book.author.split('·')[0].trim()}
      </span>
    </div>
  );
};

export const NodeDetailPanel: React.FC = () => {
  const activeTree = useCareerStore((s) => s.activeTree);
  const selectedNodeId = useCareerStore((s) => s.selectedNodeId);
  const selectNode = useCareerStore((s) => s.selectNode);
  const toggleLeaf = useCareerStore((s) => s.toggleLeaf);
  const passCompositeQuiz = useCareerStore((s) => s.passCompositeQuiz);
  const setRadarModalOpen = useCareerStore((s) => s.setRadarModalOpen);
  const setSelectedComparisonJobId = useCareerStore(
    (s) => s.setSelectedComparisonJobId
  );

  const [copiedKey, setCopiedKey] = useState<'good' | 'bad' | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizResult, setQuizResult] = useState<'IDLE' | 'PASS' | 'FAIL'>('IDLE');

  // Reset quiz UI state whenever the user selects a different node
  useEffect(() => {
    setQuizOpen(false);
    setSelectedOption(null);
    setQuizResult('IDLE');
  }, [selectedNodeId, activeTree.id]);

  const nodeMap = new Map(activeTree.nodes.map((n) => [n.id, n]));
  const selectedNode = selectedNodeId
    ? nodeMap.get(selectedNodeId)
    : activeTree.nodes[0];

  const handleCopy = async (text: string, key: 'good' | 'bad') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  if (!selectedNode) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-slate-400">
        트리의 노드를 클릭하면 상세 정보와 검증 퀴즈, AI 가이드를 확인할 수 있습니다.
      </div>
    );
  }

  const isLeaf = selectedNode.type === 'LEAF';
  const isJob =
    selectedNode.type === 'COMPOSITE' && Boolean(selectedNode.requiredMinStats);
  const isChecked = isLeaf && Boolean(selectedNode.checked);
  const isUnlocked = !isLeaf && Boolean(selectedNode.unlocked);
  const hasQuiz = isLeaf && Boolean(selectedNode.quiz);
  const compositeConditionsMet =
    !isLeaf && areCompositeConditionsMet(selectedNode, nodeMap);
  const isCompositeQuizReady =
    !isLeaf && Boolean(selectedNode.quiz) && compositeConditionsMet && !isUnlocked;

  const handleSubmitQuiz = () => {
    if (!selectedNode.quiz || selectedOption === null) return;
    if (selectedOption === selectedNode.quiz.correctIndex) {
      setQuizResult('PASS');
      if (isLeaf) {
        toggleLeaf(selectedNode.id, true);
      } else {
        passCompositeQuiz(selectedNode.id);
      }
    } else {
      setQuizResult('FAIL');
    }
  };

  return (
    <aside className="flex h-full flex-col overflow-y-auto bg-slate-900/95 border-l border-slate-800">
      {/* Header */}
      <div className="border-b border-slate-800 p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isLeaf
                ? isChecked
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
                : isUnlocked
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            {isLeaf ? (
              isChecked ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {selectedNode.category
                    ? `${LEAF_CATEGORY_LABELS[selectedNode.category]} · 검증 완료`
                    : '기초 스킬 · 완료'}
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5" />
                  {selectedNode.category
                    ? `${LEAF_CATEGORY_LABELS[selectedNode.category]} · 미완료`
                    : '기초 스킬 · 미완료'}
                </>
              )
            ) : isUnlocked ? (
              <>
                {isJob ? (
                  <Crown className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {isJob ? '최종 직무 · 해금 완료' : '융합 역량 · 해금 완료'}
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                {isJob ? '최종 직무 · 잠김' : '융합 역량 · 잠김'}
              </>
            )}
          </span>
        </div>

        <h2 className="text-lg font-bold text-slate-100 leading-snug">
          {selectedNode.label}
        </h2>
        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
          {selectedNode.description}
        </p>

        {/* Official Source & Objective Verification Criteria (LEAF ONLY) */}
        {isLeaf && (selectedNode.officialSource || selectedNode.verificationCriteria) && (
          <div className="mt-3.5 space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            {selectedNode.officialSource && (
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  {selectedNode.officialSource}
                </span>
                {selectedNode.sourceUrl && (
                  <a
                    href={selectedNode.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-cyan-300 underline"
                  >
                    근거 출처 <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
            {selectedNode.verificationCriteria && (
              <div className="flex items-start gap-1.5 text-xs text-slate-300 leading-relaxed">
                <ClipboardCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400 mt-0.5" />
                <span>
                  <strong className="text-slate-200">객관적 달성 기준:</strong>{' '}
                  {selectedNode.verificationCriteria}
                </span>
              </div>
            )}
          </div>
        )}

        {/* LEAF ONLY: Quiz Gate OR Toggle Button */}
        {isLeaf && (
          <div className="mt-4">
            {isChecked ? (
              <div className="space-y-2">
                {quizResult === 'PASS' && selectedNode.quiz && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-200">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-300 mb-1">
                      <BadgeCheck className="w-4 h-4" />
                      실력 검증 퀴즈 통과! 노드가 해금되었습니다.
                    </div>
                    <p className="leading-relaxed opacity-90">
                      {selectedNode.quiz.explanation}
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    toggleLeaf(selectedNode.id, false);
                    setQuizResult('IDLE');
                    setQuizOpen(false);
                    setSelectedOption(null);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/60 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 transition cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  검증 완료됨 (클릭 시 해제 · 연쇄 소등)
                </button>
              </div>
            ) : hasQuiz ? (
              !quizOpen ? (
                <button
                  type="button"
                  onClick={() => setQuizOpen(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  실력 검증 퀴즈 풀고 완료하기
                </button>
              ) : (
                <div className="rounded-xl border border-cyan-500/40 bg-slate-950/90 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                      <HelpCircle className="w-4 h-4" />
                      기초 실력 검증 퀴즈
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizOpen(false);
                        setSelectedOption(null);
                        setQuizResult('IDLE');
                      }}
                      className="text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>

                  <p className="text-xs font-semibold leading-relaxed text-slate-100">
                    Q. {selectedNode.quiz!.question}
                  </p>

                  <div className="space-y-1.5">
                    {selectedNode.quiz!.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedOption(idx);
                            if (quizResult === 'FAIL') setQuizResult('IDLE');
                          }}
                          className={`flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs transition cursor-pointer ${
                            isPicked
                              ? 'border-cyan-400 bg-cyan-950/50 text-cyan-100 font-semibold'
                              : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span className="shrink-0 font-bold text-slate-400">
                            {idx + 1}.
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {quizResult === 'FAIL' && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-rose-300">
                        <XCircle className="w-4 h-4" />
                        오답입니다! 개념을 다시 확인해보세요.
                      </div>
                      <p className="leading-relaxed opacity-90">
                        {selectedNode.quiz!.explanation}
                      </p>
                      <p className="text-[11px] text-amber-200/90 pt-1">
                        Tip: 아래 &ldquo;사고력 확장 질문(Good)&rdquo;으로 학습한 뒤 다시 도전하세요.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={selectedOption === null}
                      onClick={handleSubmitQuiz}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition cursor-pointer"
                    >
                      {quizResult === 'FAIL' ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" /> 다시 제출하기
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" /> 정답 확인 및 해금
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )
            ) : (
              <button
                type="button"
                onClick={() => toggleLeaf(selectedNode.id)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
              >
                <Circle className="w-4 h-4" />
                학습 완료 체크하기
              </button>
            )}
          </div>
        )}

        {/* COMPOSITE ONLY: Read-only notice + optional Composite Mastery Quiz Gate + Radar CTA */}
        {!isLeaf && (
          <div className="mt-4 space-y-2.5">
            {isCompositeQuizReady ? (
              !quizOpen ? (
                <button
                  type="button"
                  onClick={() => setQuizOpen(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-violet-500/25 hover:brightness-110 transition cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  하위 조건 충족! 종합 승급 퀴즈 풀고 해금하기
                </button>
              ) : (
                <div className="rounded-xl border border-violet-400/60 bg-slate-950/90 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-300">
                      <HelpCircle className="w-4 h-4" />
                      상위 역량 종합 승급 퀴즈
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizOpen(false);
                        setSelectedOption(null);
                        setQuizResult('IDLE');
                      }}
                      className="text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>

                  <p className="text-xs font-semibold leading-relaxed text-slate-100">
                    Q. {selectedNode.quiz!.question}
                  </p>

                  <div className="space-y-1.5">
                    {selectedNode.quiz!.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedOption(idx);
                            if (quizResult === 'FAIL') setQuizResult('IDLE');
                          }}
                          className={`flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs transition cursor-pointer ${
                            isPicked
                              ? 'border-violet-400 bg-violet-950/50 text-violet-100 font-semibold'
                              : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span className="shrink-0 font-bold text-slate-400">
                            {idx + 1}.
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {quizResult === 'FAIL' && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-rose-300">
                        <XCircle className="w-4 h-4" />
                        오답입니다! 핵심 원리를 확인하고 다시 도전하세요.
                      </div>
                      <p className="leading-relaxed opacity-90">
                        {selectedNode.quiz!.explanation}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={handleSubmitQuiz}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-violet-300 disabled:opacity-40 transition cursor-pointer"
                  >
                    {quizResult === 'FAIL' ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" /> 다시 제출하기
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" /> 정답 확인 및 상위 해금
                      </>
                    )}
                  </button>
                </div>
              )
            ) : isUnlocked && selectedNode.quiz && quizResult === 'PASS' ? (
              <div className="rounded-xl border border-amber-400/50 bg-amber-950/30 p-3 text-xs text-amber-100">
                <div className="flex items-center gap-1.5 font-bold text-amber-300 mb-1">
                  <Sparkles className="w-4 h-4" />
                  종합 승급 퀴즈 통과! 상위 노드가 점등되었습니다.
                </div>
                <p className="leading-relaxed opacity-90">
                  {selectedNode.quiz.explanation}
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-lg border border-slate-700/80 bg-slate-950/60 p-3 text-xs text-slate-400">
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  {selectedNode.quiz
                    ? '상위 노드는 직접 체크할 수 없습니다. 아래 하위 조건을 모두 충족하면 종합 승급 퀴즈가 열립니다.'
                    : '상위 노드는 직접 체크할 수 없습니다. 아래 해금 조건 중 하나를 만족하면 자동으로 점등됩니다.'}
                </span>
              </div>
            )}

            {selectedNode.requiredMinStats && (
              <button
                type="button"
                onClick={() => {
                  setSelectedComparisonJobId(selectedNode.id);
                  setRadarModalOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition cursor-pointer"
              >
                <Radar className="w-4 h-4" />이 직무 기준선과 내 역량 비교하기
              </button>
            )}
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="flex-1 p-5 space-y-5">
        {/* LEAF: Stats Weight + Exam Schedule + Recommended Books + AI Guide */}
        {isLeaf && (() => {
          const studyResources = getStudyResourcesForNode(selectedNode);
          return (
          <>
            {selectedNode.statsWeight && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  완료 시 획득 역량 스탯
                </h3>
                <div className="flex flex-wrap gap-2">
                  {STAT_KEYS.filter(
                    (k) => (selectedNode.statsWeight?.[k] ?? 0) > 0
                  ).map((key) => (
                    <span
                      key={key}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        isChecked
                          ? 'border-cyan-500/40 bg-cyan-950/50 text-cyan-200'
                          : 'border-slate-700 bg-slate-800/70 text-slate-300'
                      }`}
                    >
                      {STAT_LABELS[key]}
                      <strong className="text-cyan-300">
                        +{selectedNode.statsWeight?.[key]}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Exam Schedule Card (when applicable) */}
            {studyResources.examSchedule && (
              <div className="rounded-xl border border-indigo-500/35 bg-indigo-950/25 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                    <Calendar className="w-3.5 h-3.5" />
                    시험 일정 · 접수 안내
                  </span>
                  <a
                    href={studyResources.examSchedule.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-200 hover:text-white underline"
                  >
                    공식 접수처 <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="text-xs font-bold text-slate-100">
                  {studyResources.examSchedule.examName}
                </div>
                <p className="text-[11px] leading-relaxed text-indigo-100/85">
                  {studyResources.examSchedule.scheduleText}
                </p>
              </div>
            )}

            {/* Recommended Reference Books */}
            {studyResources.books.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                  추천 참고서 & 구매 링크
                </h3>
                <div className="space-y-2">
                  {studyResources.books.map((book, idx) => (
                    <a
                      key={idx}
                      href={book.purchaseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 transition hover:border-cyan-400/60 hover:bg-slate-900"
                    >
                      <BookCoverThumb book={book} />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-cyan-200 line-clamp-2 leading-snug">
                          {book.title}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {book.author}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300">
                          <ShoppingCart className="w-3 h-3" />
                          교보문고 구매하기
                          <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selectedNode.aiGuide && (
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  이 자격·실무 준비를 위한 AI 활용 가이드
                </h3>

                {/* Bad Prompt */}
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      AI 의존적 질문 (Bad)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-rose-100/85">
                    &ldquo;{selectedNode.aiGuide.badPrompt}&rdquo;
                  </p>
                </div>

                {/* Good Prompt */}
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      사고력 확장 질문 (Good)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(selectedNode.aiGuide!.goodPrompt, 'good')
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20 transition cursor-pointer"
                    >
                      {copiedKey === 'good' ? (
                        <>
                          <Check className="w-3 h-3" /> 복사됨
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> 복사
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-emerald-50">
                    &ldquo;{selectedNode.aiGuide.goodPrompt}&rdquo;
                  </p>
                </div>

                {/* Tip */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    학습 핵심 팁
                  </div>
                  <p className="text-xs leading-relaxed text-amber-100/90">
                    {selectedNode.aiGuide.tip}
                  </p>
                </div>
              </div>
            )}
          </>
          );
        })()}

        {/* COMPOSITE: Unlock Conditions Breakdown */}
        {!isLeaf && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                해금 조건 현황 (OR 중 1개 충족)
              </h3>
            </div>

            {(selectedNode.unlockConditions ?? []).map((andGroup, idx) => {
              const branchLabel = String.fromCharCode(65 + idx); // A, B, C...
              const isBranchMet =
                andGroup.length > 0 &&
                andGroup.every((id) => isNodeActive(nodeMap.get(id)));

              return (
                <div key={idx} className="space-y-2">
                  {idx > 0 && (
                    <div className="flex items-center gap-2 py-0.5">
                      <div className="h-px flex-1 bg-slate-800" />
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                        OR
                      </span>
                      <div className="h-px flex-1 bg-slate-800" />
                    </div>
                  )}

                  <div
                    className={`rounded-xl border p-3.5 ${
                      isBranchMet
                        ? 'border-amber-400/60 bg-amber-950/25'
                        : 'border-slate-800 bg-slate-950/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-200">
                        조건 {branchLabel} (모두 충족 필요)
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          isBranchMet ? 'text-amber-300' : 'text-slate-400'
                        }`}
                      >
                        {isBranchMet ? '충족됨' : '진행 중'}
                      </span>
                    </div>

                    <ul className="space-y-1.5">
                      {andGroup.map((depId) => {
                        const depNode = nodeMap.get(depId);
                        const met = isNodeActive(depNode);
                        return (
                          <li key={depId}>
                            <button
                              type="button"
                              onClick={() => selectNode(depId)}
                              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                                met
                                  ? 'bg-cyan-950/40 text-cyan-200 hover:bg-cyan-950/60'
                                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                {met ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                ) : (
                                  <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                )}
                                <span className="font-medium">
                                  {depNode?.label ?? depId}
                                </span>
                              </span>
                              <span className="flex items-center gap-1 text-[10px] opacity-75">
                                {met ? '완료' : '미완료'}
                                <ArrowUpRight className="w-3 h-3" />
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
