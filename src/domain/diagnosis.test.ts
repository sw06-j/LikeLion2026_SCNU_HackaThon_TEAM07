/**
 * (d) 진단 스탯 산출 — 테스트 케이스 3개 (페르소나)
 *   A. 컴공 2학년, 과제는 AI로, 프론트 희망  → 의존 '맡기는 편', 입문 기준선 아래가 대부분
 *   B. 비전공 입문자, 분야 미정              → '균형형', 거의 모든 축이 바닥값 근처
 *   C. 프로젝트 경험 + 검증하며 씀, 데이터 관심 → '주도형', 기준선 위·아래가 섞임
 */
import { describe, expect, it } from 'vitest';
import { AXES, DATA } from '../data';
import { diagnose, surveyMax } from './diagnosis';
import { compareRows } from './stats';

const run = (answers: Record<string, string>) => diagnose(DATA.diagnosis, AXES, answers);
const vsStarter = (answers: Record<string, string>) =>
  compareRows(AXES, run(answers).stats, DATA.diagnosis.starterBaseline.values, DATA.axes.nearRange);

const A = { experience: 'b', concept: 'b', build: 'b', debug: 'a', usage: 'a', verify: 'b', interest: 'a' };
const B = { experience: 'a', concept: 'a', build: 'a', debug: 'b', usage: 'b', verify: 'c', interest: 'e' };
const C = { experience: 'c', concept: 'c', build: 'c', debug: 'c', usage: 'c', verify: 'd', interest: 'c' };

describe('FN-01 자가진단 점수 산출', () => {
  it('A: 결과를 AI에 맡기는 패턴 → 의존 점수 높음, AI 활용력은 낮음 (많이 쓰는 것 ≠ 잘 쓰는 것)', () => {
    const r = run(A);
    expect(r.stats).toEqual({ theory: 14, implementation: 20, design: 5, problemSolving: 11, aiLiteracy: 11 });
    expect(r.dependency.score).toBe(89);
    expect(r.dependency.level.id).toBe('DELEGATING');
    expect(r.dependency.evidence[0].points).toBe(3); // 근거가 큰 순으로 정렬
    expect(r.interest).toBe('frontend');
    expect(r.summary).toContain('구현력이 가장 높고, 설계력이 가장 낮아요');
    expect(vsStarter(A).filter((x) => x.band === 'below').length).toBeGreaterThanOrEqual(4);
  });

  it('B: 입문자 + 검색·실행으로 확인 → 균형형, 관심 미정이면 interest 는 null', () => {
    const r = run(B);
    expect(r.dependency.level.id).toBe('BALANCED');
    expect(r.interest).toBeNull();
    expect(r.stats.implementation).toBe(DATA.diagnosis.scoring.floor); // 응답 근거가 없으면 바닥값
    expect(r.answered).toBe(7);
  });

  it('C: 추측→확인, 내 말로 설명 → 주도형, 입문 기준선 위·아래가 함께 나온다', () => {
    const r = run(C);
    expect(r.dependency.score).toBe(0);
    expect(r.dependency.level.id).toBe('CENTERED');
    const bands = new Set(vsStarter(C).map((x) => x.band));
    expect(bands.has('above') && bands.has('below')).toBe(true);
    expect(r.weakest).toBe('design');
  });

  it('경계: 모든 응답 조합에서 스탯은 floor~cap, 의존 점수는 0~100 안에 있다', () => {
    const { floor, cap } = DATA.diagnosis.scoring;
    let combos: Record<string, string>[] = [{}];
    for (const q of DATA.diagnosis.questions)
      combos = combos.flatMap((c) => q.options.map((o) => ({ ...c, [q.id]: o.id })));
    expect(combos.length).toBe(25600);
    let reachedCap = false;
    for (const c of combos) {
      const r = run(c);
      for (const v of Object.values(r.stats)) {
        expect(v >= floor && v <= cap).toBe(true);
        if (v === cap) reachedCap = true;
      }
      expect(r.dependency.score >= 0 && r.dependency.score <= 100).toBe(true);
    }
    expect(reachedCap).toBe(true);
    const none = run({});
    expect(Object.values(none.stats).every((v) => v === floor)).toBe(true);
    expect(none.flat).toBe(true);
    expect(surveyMax(DATA.diagnosis.questions).dependency).toBe(9);
  });
});
