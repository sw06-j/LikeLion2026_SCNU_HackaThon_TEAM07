import { describe, expect, it } from 'vitest';
import {
  QUESTIONS_PER_PAGE,
  STANDARD_SURVEY_ITEMS,
  SurveyResponseMap,
  TOTAL_SURVEY_PAGES,
  analyzeHollandCode,
  calculateHollandJobMatch,
  isAllSameResponse,
  isSurveyComplete,
  runCareerSurveyPipeline,
} from './careerSurveyPipeline';
import { RIASEC_KEYS, RiasecKey } from '../types/career';

function buildResponsesByType(
  perTypeScore: Record<RiasecKey, 1 | 2 | 3 | 4 | 5>
): SurveyResponseMap {
  const map: SurveyResponseMap = {};
  for (const item of STANDARD_SURVEY_ITEMS) {
    map[item.code] = perTypeScore[item.type];
  }
  return map;
}

describe('Notion Spec 48-Item Holland RIASEC Pipeline (6 Numeric Values Output)', () => {
  it('has 48 items alternating R->I->A->S->E->C across 8 pages of 6 items', () => {
    expect(STANDARD_SURVEY_ITEMS).toHaveLength(48);
    expect(QUESTIONS_PER_PAGE).toBe(6);
    expect(TOTAL_SURVEY_PAGES).toBe(8);

    STANDARD_SURVEY_ITEMS.forEach((item, idx) => {
      expect(item.displayOrder).toBe(idx + 1);
      expect(item.type).toBe(RIASEC_KEYS[idx % 6]);
    });
  });

  it('outputs strictly 6 numeric values (R, I, A, S, E, C) in range 8~40', () => {
    const responses = buildResponsesByType({
      R: 2,
      I: 5,
      A: 4,
      S: 3,
      E: 2,
      C: 1,
    });

    expect(isSurveyComplete(responses)).toBe(true);
    expect(isAllSameResponse(responses)).toBe(false);

    const payload = runCareerSurveyPipeline(responses);

    // 정확히 6개의 키만 존재하고 모두 유한한 숫자여야 함
    expect(Object.keys(payload)).toEqual(['R', 'I', 'A', 'S', 'E', 'C']);
    expect(Object.keys(payload)).toHaveLength(6);

    for (const key of RIASEC_KEYS) {
      expect(typeof payload[key]).toBe('number');
      expect(Number.isInteger(payload[key])).toBe(true);
      expect(payload[key]).toBeGreaterThanOrEqual(8);
      expect(payload[key]).toBeLessThanOrEqual(40);
    }

    expect(payload).toEqual({ R: 16, I: 40, A: 32, S: 24, E: 16, C: 8 });
  });

  it('breaks ties by 5-point count and formats exact ties with slash', () => {
    // I와 A 모두 합계 24점이지만 I에 5점이 더 많도록 구성
    const responses = buildResponsesByType({
      R: 1,
      I: 3,
      A: 3,
      S: 2,
      E: 1,
      C: 1,
    });
    // I1=5, I2=1 (합 변화 0, 5점 1개 추가)
    responses['I1'] = 5;
    responses['I2'] = 1;

    const scores = runCareerSurveyPipeline(responses);
    expect(scores.I).toBe(24);
    expect(scores.A).toBe(24);

    const analysis = analyzeHollandCode(scores, responses);
    expect(analysis.rankedTypes[0]).toBe('I');
    expect(analysis.rankedTypes[1]).toBe('A');
    expect(analysis.primaryDisplayCode).toBe('IA');

    // 완전 동점(점수 동일 + 5점 개수 동일) 시 "/" 병기 확인
    const exactTie = analyzeHollandCode(
      { R: 10, I: 30, A: 30, S: 20, E: 10, C: 10 },
      buildResponsesByType({ R: 1, I: 4, A: 4, S: 2, E: 1, C: 1 })
    );
    expect(exactTie.primaryDisplayCode).toBe('I/A');
  });

  it('detects flat profile (diff < 8), low interest (max <= 20), and all-same responses', () => {
    const allTwos = buildResponsesByType({ R: 2, I: 2, A: 2, S: 2, E: 2, C: 2 });
    expect(isAllSameResponse(allTwos)).toBe(true);

    const scores = runCareerSurveyPipeline(allTwos);
    const analysis = analyzeHollandCode(scores, allTwos);
    expect(analysis.isFlatProfile).toBe(true);
    expect(analysis.isLowInterest).toBe(true);
  });

  it('matches Notion weighted Holland job match formula: IAS vs IAC = 93%', () => {
    // 사용자 코드 "IAS" (I: 34, A: 30, S: 27)
    const userScores = { R: 15, I: 34, A: 30, S: 27, E: 18, C: 20 };
    expect(calculateHollandJobMatch(userScores, 'IAC')).toBe(93);
    expect(calculateHollandJobMatch(userScores, 'IAS')).toBe(100);
    // 2자리 직업 코드 "IA" -> (3*3 + 2*2) / 14 = 93%
    expect(calculateHollandJobMatch(userScores, 'IA')).toBe(93);
  });
});
