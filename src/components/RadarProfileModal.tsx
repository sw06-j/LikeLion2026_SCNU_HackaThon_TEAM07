import React, { useMemo } from 'react';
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
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Compass,
  Crown,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  getEffectiveBaseStats,
  useCareerStore,
} from '../store/useCareerStore';
import { STAT_KEYS, STAT_LABELS } from '../types/career';
import {
  calculateCurrentStats,
  calculateStatAchievementRate,
  getJobMatchInfos,
  getLackingStats,
} from '../utils/evaluateTree';
import {
  characterById,
  characterComment,
  strongestAndWeakest,
} from '../characters/characters';
import { CharacterAvatar } from './character/CharacterAvatar';

export const RadarProfileModal: React.FC = () => {
  const isOpen = useCareerStore((s) => s.isRadarModalOpen);
  const setOpen = useCareerStore((s) => s.setRadarModalOpen);
  const activeTree = useCareerStore((s) => s.activeTree);
  const surveyNumericPayload = useCareerStore((s) => s.surveyNumericPayload);
  const selectedComparisonJobId = useCareerStore(
    (s) => s.selectedComparisonJobId
  );
  const setSelectedComparisonJobId = useCareerStore(
    (s) => s.setSelectedComparisonJobId
  );

  const characterId = useCareerStore((s) => s.characterId);
  const character = characterById(characterId);

  const baseStats = getEffectiveBaseStats(surveyNumericPayload);

  const currentStats = useMemo(
    () => calculateCurrentStats(activeTree, baseStats),
    [activeTree, baseStats]
  );

  const rankedJobs = useMemo(
    () => getJobMatchInfos(activeTree, currentStats),
    [activeTree, currentStats]
  );

  // Target job: explicit dropdown selection if valid, otherwise #1 best matching job
  const targetJobInfo = useMemo(() => {
    if (selectedComparisonJobId) {
      const found = rankedJobs.find(
        (j) => j.node.id === selectedComparisonJobId
      );
      if (found) return found;
    }
    return rankedJobs[0] ?? null;
  }, [rankedJobs, selectedComparisonJobId]);

  const targetStats = targetJobInfo?.node.requiredMinStats ?? {
    theory: 70,
    practice: 70,
    problemSolving: 70,
    creativity: 70,
    communication: 70,
    aiLiteracy: 70,
  };

  const achievementRate = useMemo(
    () => calculateStatAchievementRate(currentStats, targetStats),
    [currentStats, targetStats]
  );

  const lackingStats = useMemo(
    () => getLackingStats(currentStats, targetStats, 2),
    [currentStats, targetStats]
  );

  const chartData = useMemo(
    () =>
      STAT_KEYS.map((key) => ({
        axis: STAT_LABELS[key],
        required: targetStats[key],
        current: currentStats[key],
        fullMark: 100,
      })),
    [currentStats, targetStats]
  );

  const characterLine = useMemo(() => {
    const { strongest, weakest } = strongestAndWeakest(currentStats, targetStats);
    return characterComment(character, strongest, weakest);
  }, [character, currentStats, targetStats]);

  if (!isOpen) return null;

  const isOpenMode = activeTree.mode === 'OPEN';
  const top3Jobs = rankedJobs.slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-semibold text-cyan-300 border border-cyan-500/30">
                <Target className="w-3.5 h-3.5" /> 6대 범용 역량 프로필
              </span>
              <span className="text-xs text-slate-400">
                {isOpenMode ? '탐색 모드 (OPEN)' : '목표 지정 모드 (FIXED)'}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-100">
              {targetJobInfo
                ? `${targetJobInfo.node.label} 기준 역량 비교`
                : activeTree.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
          {/* Left: 6-Axis Radar Chart */}
          <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-950/60 p-4 lg:col-span-7">
            {/* OPEN mode job comparison dropdown */}
            {rankedJobs.length > 1 && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="compare-job-select"
                  className="text-xs font-medium text-slate-400"
                >
                  비교 기준 직무 (배경 회색 영역):
                </label>
                <select
                  id="compare-job-select"
                  value={targetJobInfo?.node.id ?? ''}
                  onChange={(e) =>
                    setSelectedComparisonJobId(e.target.value || null)
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-100 focus:border-cyan-400 focus:outline-none"
                >
                  {rankedJobs.map((job, idx) => (
                    <option key={job.node.id} value={job.node.id}>
                      {idx === 0 ? '★ 추천 1순위: ' : ''}
                      {job.node.label} (매칭률 {job.overallMatchScore}%)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="74%" data={chartData}>
                  <PolarGrid stroke="var(--color-chart-grid)" />
                  <PolarAngleAxis
                    dataKey="axis"
                    tick={{ fill: 'var(--color-slate-300)', fontSize: 12, fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: 'var(--color-chart-tick)', fontSize: 10 }}
                    axisLine={false}
                  />
                  {/* Background: Target Job Minimum Required Stats (Translucent Gray) */}
                  <Radar
                    name={`${targetJobInfo?.node.label ?? '목표 직무'} 최소 요구 역량`}
                    dataKey="required"
                    stroke="var(--color-chart-reference)"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fill="var(--color-chart-reference)"
                    fillOpacity={0.22}
                  />
                  {/* Foreground: User Current Stats (Vivid Cyan) */}
                  <Radar
                    name="나의 현재 달성 역량"
                    dataKey="current"
                    stroke="var(--color-chart-current)"
                    strokeWidth={2.5}
                    fill="var(--color-chart-current-fill)"
                    fillOpacity={0.42}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-slate-900)',
                      borderColor: 'var(--color-slate-700)',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: 'var(--color-slate-100)',
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right: Achievement %, Lacking TOP 2, OPEN Mode Top 3 Jobs */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {/* Achievement Card */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">
                  목표 역량 달성률
                </span>
                {targetJobInfo?.unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                    <Crown className="w-3 h-3" /> 트리 해금 완료!
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <TrendingUp className="w-3.5 h-3.5 text-cyan-400" /> 성장 중
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-cyan-300">
                  {achievementRate}%
                </span>
                <span className="text-xs text-slate-400">
                  (트리 조건 진행도 {targetJobInfo?.conditionProgress ?? 0}%)
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, achievementRate)}%` }}
                />
              </div>
            </div>

            {/* Lacking Stats TOP 2 */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                보완이 필요한 핵심 역량 TOP 2
              </h3>

              {lackingStats.length === 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  모든 6대 역량이 목표 직무 최소 기준을 충족했습니다!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {lackingStats.map((item, idx) => (
                    <div
                      key={item.key}
                      className="rounded-xl border border-slate-800 bg-slate-900/90 p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-100">
                          {idx + 1}. {STAT_LABELS[item.key]}
                        </span>
                        <span className="font-semibold text-rose-300">
                          -{item.deficit}pt 부족
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span>현재 {item.current}</span>
                        <span>목표 기준 {item.required}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-rose-400"
                          style={{
                            width: `${Math.min(100, Math.round((item.current / Math.max(1, item.required)) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 선택한 학습 캐릭터 한 줄 (차트 영역 밖) */}
              <p className="mt-3 flex items-center gap-2 border-t border-slate-800 pt-3 text-xs leading-snug text-slate-300">
                <CharacterAvatar character={character} />
                <span>{characterLine}</span>
              </p>
            </div>

            {/* OPEN Mode: Top 3 Reachable Jobs */}
            {isOpenMode && top3Jobs.length > 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 mb-3">
                  <Compass className="w-4 h-4" />
                  현재 스킬 기반 도달 가능 직업 TOP 3
                </h3>

                <div className="space-y-2">
                  {top3Jobs.map((job, idx) => {
                    const isSelected = targetJobInfo?.node.id === job.node.id;
                    return (
                      <button
                        key={job.node.id}
                        type="button"
                        onClick={() => setSelectedComparisonJobId(job.node.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                          isSelected
                            ? 'border-cyan-400/70 bg-cyan-950/40'
                            : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                              job.unlocked
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                              {job.node.label}
                              {job.unlocked && (
                                <Award className="w-3.5 h-3.5 text-amber-300" />
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              스킬 조건 {job.conditionProgress}% · 역량{' '}
                              {job.statAchievementRate}%
                            </div>
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-cyan-300">
                          {job.overallMatchScore}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
