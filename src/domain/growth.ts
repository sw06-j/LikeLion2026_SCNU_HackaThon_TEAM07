/**
 * 캐릭터·티어·보상 1차. '많이 체크했다'만으로 오르지 않게, 차트 확장(평균) + 균형 지수 + 자기 점검 + 검증을 함께 본다.
 */
import type { DependencyLevelId, GrowthConfig, RewardDef, TierCriteria, TierDef } from './types';

export interface GrowthMetrics {
  mean: number;
  balance: number;
  checked: number;
  reflections: number;
  verified: number;
  jobReached: boolean;
  meetsBaseline: boolean;
  dependency: DependencyLevelId;
}

const DEPENDENCY_ORDER: DependencyLevelId[] = ['CENTERED', 'BALANCED', 'LEANING', 'DELEGATING'];

export interface CriterionCheck {
  key: keyof TierCriteria;
  label: string;
  done: boolean;
  /** 진행 표시용 (0~1) */
  ratio: number;
  detail: string;
}

export function checkCriteria(criteria: TierCriteria, m: GrowthMetrics, dependencyLabel: (id: DependencyLevelId) => string): CriterionCheck[] {
  const list: CriterionCheck[] = [];
  const num = (key: keyof TierCriteria, label: string, have: number, need: number, fmt = (v: number) => String(v)) =>
    list.push({ key, label, done: have >= need, ratio: Math.min(1, need ? have / need : 1), detail: `${fmt(have)} / ${fmt(need)}` });
  if (criteria.checked !== undefined) num('checked', '완료한 노드', m.checked, criteria.checked);
  if (criteria.mean !== undefined) num('mean', '평균 역량', m.mean, criteria.mean);
  if (criteria.balance !== undefined) num('balance', '균형 지수', m.balance, criteria.balance, (v) => v.toFixed(2));
  if (criteria.reflections !== undefined) num('reflections', '자기 점검 마친 노드', m.reflections, criteria.reflections);
  if (criteria.verified !== undefined) num('verified', '검증 테스트', m.verified, criteria.verified, (v) => `${v}회`);
  if (criteria.jobReached) list.push({ key: 'jobReached', label: '직무 노드 도달', done: m.jobReached, ratio: m.jobReached ? 1 : 0, detail: m.jobReached ? '도달' : '아직' });
  if (criteria.meetsBaseline)
    list.push({ key: 'meetsBaseline', label: '목표 직무 최소 기준 5축 충족', done: m.meetsBaseline, ratio: m.meetsBaseline ? 1 : 0, detail: m.meetsBaseline ? '충족' : '아직' });
  if (criteria.maxDependency) {
    const ok = DEPENDENCY_ORDER.indexOf(m.dependency) <= DEPENDENCY_ORDER.indexOf(criteria.maxDependency);
    list.push({ key: 'maxDependency', label: `AI 사용 방식 '${dependencyLabel(criteria.maxDependency)}' 이상`, done: ok, ratio: ok ? 1 : 0, detail: dependencyLabel(m.dependency) });
  }
  return list;
}

export interface TierStatus {
  current: TierDef;
  next: TierDef | null;
  nextChecks: CriterionCheck[];
  unlockedRewards: RewardDef[];
  lockedRewards: RewardDef[];
}

/** 티어는 순서대로만 오른다: 앞 단계 조건을 모두 채워야 다음 단계를 본다 */
export function computeTier(config: GrowthConfig, m: GrowthMetrics, dependencyLabel: (id: DependencyLevelId) => string): TierStatus {
  const tiers = [...config.tiers].sort((a, b) => a.level - b.level);
  let current = tiers[0];
  for (const tier of tiers.slice(1)) {
    if (checkCriteria(tier.criteria, m, dependencyLabel).every((c) => c.done)) current = tier;
    else break;
  }
  const next = tiers.find((t) => t.level === current.level + 1) ?? null;
  return {
    current,
    next,
    nextChecks: next ? checkCriteria(next.criteria, m, dependencyLabel) : [],
    unlockedRewards: config.rewards.filter((r) => r.tier <= current.level),
    lockedRewards: config.rewards.filter((r) => r.tier > current.level),
  };
}
