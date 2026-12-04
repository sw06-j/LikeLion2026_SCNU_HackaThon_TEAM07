import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Compass,
  Crown,
  Radar,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  getEffectiveBaseStats,
  useCareerStore,
} from '../store/useCareerStore';
import {
  calculateCurrentStats,
  getJobMatchInfos,
} from '../utils/evaluateTree';
import { TechTreeCanvas } from './TechTreeCanvas';
import { NodeDetailPanel } from './NodeDetailPanel';
import { RadarProfileModal } from './RadarProfileModal';
import { AccountMenu } from './AccountMenu';

export const DashboardScreen: React.FC = () => {
  const activeTree = useCareerStore((s) => s.activeTree);
  const surveyNumericPayload = useCareerStore((s) => s.surveyNumericPayload);
  const setScreen = useCareerStore((s) => s.setScreen);
  const setRadarModalOpen = useCareerStore((s) => s.setRadarModalOpen);
  const resetTreeProgress = useCareerStore((s) => s.resetTreeProgress);

  const baseStats = getEffectiveBaseStats(surveyNumericPayload);

  const { leafCount, checkedLeafCount, unlockedJobCount, topJob } =
    useMemo(() => {
      const leaves = activeTree.nodes.filter((n) => n.type === 'LEAF');
      const checked = leaves.filter((n) => n.checked).length;
      const stats = calculateCurrentStats(activeTree, baseStats);
      const jobs = getJobMatchInfos(activeTree, stats);
      const unlockedJobs = jobs.filter((j) => j.unlocked).length;
      return {
        leafCount: leaves.length,
        checkedLeafCount: checked,
        unlockedJobCount: unlockedJobs,
        topJob: jobs[0] ?? null,
      };
    }, [activeTree, baseStats]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Top Navigation Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 sm:px-6 backdrop-blur">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setScreen('CAREER_SELECT')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-peach/70 hover:bg-peach/10 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            진로 변경
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base sm:text-lg font-extrabold text-slate-100">
                {activeTree.title}
              </h1>
              <span
                className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  activeTree.mode === 'OPEN'
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                    : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                }`}
              >
                {activeTree.mode === 'OPEN' ? (
                  <>
                    <Compass className="w-3 h-3" /> 탐색형 (OPEN)
                  </>
                ) : (
                  <>
                    <Target className="w-3 h-3" /> 목표 지정형 (FIXED)
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Live Progress Pills */}
          <div className="hidden md:flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs">
            <span className="text-slate-400">기초 스킬</span>
            <strong className="text-cyan-300">
              {checkedLeafCount} / {leafCount}
            </strong>
            <span className="text-slate-700">|</span>
            {unlockedJobCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                <Crown className="w-3.5 h-3.5" />
                {unlockedJobCount}개 직무 해금!
              </span>
            ) : (
              <span className="text-slate-400">
                1순위 매칭{' '}
                <strong className="text-slate-200">
                  {topJob?.overallMatchScore ?? 0}%
                </strong>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={resetTreeProgress}
            title="체크 상태 초기화"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-peach/70 hover:bg-peach/10 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">초기화</span>
          </button>

          <button
            type="button"
            onClick={() => setRadarModalOpen(true)}
            aria-label="내 역량 프로필"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-brand to-cyan-400 px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-lg shadow-brand/25 hover:brightness-110 transition cursor-pointer"
          >
            <Radar className="w-4 h-4" />
            <span className="hidden sm:inline">내 역량 프로필</span>
            {topJob && (
              <span className="rounded-md bg-slate-950/20 px-1.5 py-0.5 text-[11px] font-extrabold">
                {topJob.statAchievementRate}%
              </span>
            )}
          </button>

          <AccountMenu />
        </div>
      </header>

      {/* Main Split View: 70% Left Tree Canvas, 30% Right Detail Panel */}
      <main className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        <section className="relative h-[56vh] lg:h-full lg:w-[70%] shrink-0">
          <TechTreeCanvas />

          {/* Floating Hint Banner if nothing checked yet */}
          {checkedLeafCount === 0 && (
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 rounded-full border border-cyan-500/40 bg-slate-900/90 px-4 py-2 text-xs font-medium text-cyan-200 shadow-lg backdrop-blur">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              아래쪽 기초 스킬 노드를 체크하면 상위 역량과 직업이 자동으로
              점등됩니다!
            </div>
          )}
        </section>

        <section className="h-[44vh] lg:h-full lg:w-[30%] overflow-hidden">
          <NodeDetailPanel />
        </section>
      </main>

      {/* [S-04] Radar Chart Profile Modal */}
      <RadarProfileModal />
    </div>
  );
};
