import { describe, expect, it } from 'vitest';
import { DATA, dependencyLabel } from '../data';
import { computeTier, type GrowthMetrics } from './growth';

const base: GrowthMetrics = {
  mean: 12, balance: 0.25, checked: 0, reflections: 0, verified: 0,
  jobReached: false, meetsBaseline: false, dependency: 'DELEGATING',
};
const tier = (m: Partial<GrowthMetrics>) => computeTier(DATA.growth, { ...base, ...m }, (id) => dependencyLabel(id));

describe('티어·보상', () => {
  it('진단 직후는 1단계, 다음 단계 조건을 체크리스트로 보여 준다', () => {
    const t = tier({});
    expect(t.current.level).toBe(1);
    expect(t.nextChecks.map((c) => c.key)).toEqual(['checked', 'mean']);
    expect(t.unlockedRewards).toHaveLength(0);
  });

  it('체크만 많이 해도 균형·자기 점검이 없으면 3단계로 오르지 않는다', () => {
    expect(tier({ checked: 10, mean: 40, balance: 0.3, reflections: 0 }).current.level).toBe(2);
    expect(tier({ checked: 10, mean: 40, balance: 0.55, reflections: 2 }).current.level).toBe(3);
  });

  it('5단계는 기준 충족 + 균형 + 검증 + 의존도 균형형 이상', () => {
    const all = { checked: 15, mean: 70, balance: 0.75, reflections: 6, verified: 1, jobReached: true, meetsBaseline: true };
    expect(tier({ ...all, dependency: 'LEANING' }).current.level).toBe(4);
    const t = tier({ ...all, dependency: 'BALANCED' });
    expect(t.current.level).toBe(5);
    expect(t.next).toBeNull();
    expect(t.unlockedRewards.map((r) => r.id)).toContain('reviewer-mode');
  });
});
