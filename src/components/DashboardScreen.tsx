import React, { useMemo } from 'react';
import {
  Award,
  Compass,
  Crown,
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
import { CompassLogo } from './CompassLogo';

export const DashboardScreen: React.FC = () => {
  const activeTree = useCareerStore((s) => s.activeTree);
  const surveyNumericPayload = useCareerStore((s) => s.surveyNumericPayload);
  const unlockedTitles = useCareerStore((s) => s.unlockedTitles);
  const setRadarModalOpen = useCareerStore((s) => s.setRadarModalOpen);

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
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 bg-slate-900/85 px-4 sm:px-6 backdrop-blur-md">
        <div className="flex items-center gap-3.5 min-w-0">
          <CompassLogo size="sm" />
          <div className="h-5 w-px bg-slate-800 hidden sm:block" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm sm:text-base font-extrabold text-slate-100">
                {activeTree.title}
              </h1>
              <span
                className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  activeTree.mode === 'OPEN'
                    ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
                    : 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/25'
                }`}
              >
                {activeTree.mode === 'OPEN' ? (
                  <>
                    <Compass className="w-3 h-3" /> 자유 탐색
                  </>
                ) : (
                  <>
                    <Target className="w-3 h-3" /> 목표 항로
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Live Progress Pills */}
          <div className="hidden md:flex items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-950/70 px-3 py-1.5 text-xs">
            <span className="text-slate-400">달성 역량</span>
            <strong className="text-cyan-300">
              {checkedLeafCount} / {leafCount}
            </strong>
            <span className="text-slate-700">|</span>
            {unlockedJobCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                <Crown className="w-3.5 h-3.5" />
                열린 직무 {unlockedJobCount}
              </span>
            ) : (
              <span className="text-slate-400">
                항로 적합도{' '}
                <strong className="text-slate-200">
                  {topJob?.overallMatchScore ?? 0}%
                </strong>
              </span>
            )}
          </div>

          {unlockedTitles.length > 0 && (
            <div
              title={unlockedTitles.map((t) => t.label).join(', ')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-200"
            >
              <Award className="w-3.5 h-3.5 text-amber-300" />
              획득 타이틀 {unlockedTitles.length}
            </div>
          )}

          <button
            type="button"
            onClick={() => setRadarModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            역량 나침반
          </button>
        </div>
      </header>

      {/* Main Split View: 70% Left Tree Canvas, 30% Right Detail Panel */}
      <main className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        <section className="relative h-[56vh] lg:h-full lg:w-[70%] shrink-0">
          <TechTreeCanvas />

          {/* Floating Hint Banner if nothing checked yet */}
          {checkedLeafCount === 0 && (
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 rounded-full border border-cyan-500/30 bg-slate-900/90 px-4 py-2 text-xs font-medium text-cyan-200 shadow-lg backdrop-blur">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              아래쪽 기초 역량 노드를 선택해 검증을 통과하면 상위 항로가 열립니다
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
