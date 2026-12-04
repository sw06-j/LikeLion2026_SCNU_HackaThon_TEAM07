import { describe, expect, it } from 'vitest';
import {
  STANDARD_SURVEY_ITEMS,
  SurveyResponseMap,
  normalizeLikert,
  runCareerSurveyPipeline,
  scoreCareerMatchByRiasec,
} from './careerSurveyPipeline';
import { CAREER_PRESET_CHIPS } from '../data/mockTrees';
import { RIASEC_KEYS, STAT_KEYS } from '../types/career';

function assertNumericOnly(obj: unknown): void {
  if (typeof obj === 'number') {
    expect(Number.isFinite(obj)).toBe(true);
    return;
  }
  expect(obj).not.toBeNull();
  expect(typeof obj).toBe('object');
  for (const val of Object.values(obj as Record<string, unknown>)) {
    assertNumericOnly(val);
  }
}

describe('Standard Career Survey Numeric-Only Pipeline', () => {
  it('normalizes 5-point Likert scores and handles reverse scoring accurately', () => {
    expect(normalizeLikert(1)).toBe(0);
    expect(normalizeLikert(3)).toBe(50);
    expect(normalizeLikert(5)).toBe(100);

    expect(normalizeLikert(1, true)).toBe(100);
    expect(normalizeLikert(3, true)).toBe(50);
    expect(normalizeLikert(5, true)).toBe(0);
  });

  it('outputs strictly numeric payload with zero strings or raw survey text', () => {
    const responses: SurveyResponseMap = {};
    for (const item of STANDARD_SURVEY_ITEMS) {
      responses[item.id] = 4;
    }

    const payload = runCareerSurveyPipeline(responses);
    assertNumericOnly(payload);
    expect(Object.keys(payload).sort()).toEqual([
      'aiDependencyScore',
      'baseStats',
      'riasec',
    ]);

    for (const key of RIASEC_KEYS) {
      expect(payload.riasec[key]).toBeGreaterThanOrEqual(0);
      expect(payload.riasec[key]).toBeLessThanOrEqual(100);
    }
    for (const key of STAT_KEYS) {
      expect(payload.baseStats[key]).toBeGreaterThanOrEqual(8);
      expect(payload.baseStats[key]).toBeLessThanOrEqual(45);
    }
    expect(payload.aiDependencyScore).toBeGreaterThanOrEqual(0);
    expect(payload.aiDependencyScore).toBeLessThanOrEqual(100);
  });

  it('distinguishes high AI dependency from proactive AI verification', () => {
    const dependentPayload = runCareerSurveyPipeline({
      'ai-dep-copy': 5,
      'ai-lit-verify': 1,
    });
    const proactivePayload = runCareerSurveyPipeline({
      'ai-dep-copy': 1,
      'ai-lit-verify': 5,
    });

    expect(dependentPayload.aiDependencyScore).toBe(100);
    expect(proactivePayload.aiDependencyScore).toBe(0);
    expect(proactivePayload.baseStats.aiLiteracy).toBeGreaterThan(
      dependentPayload.baseStats.aiLiteracy
    );
  });

  it('ranks career presets accurately via pure numeric RIASEC cosine similarity', () => {
    const techUser = runCareerSurveyPipeline({
      'riasec-r': 4,
      'riasec-i': 5,
      'riasec-a': 3,
      'riasec-s': 2,
      'riasec-e': 2,
      'riasec-c': 3,
    });

    const ranked = [...CAREER_PRESET_CHIPS]
      .map((c) => ({
        id: c.id,
        score: scoreCareerMatchByRiasec(techUser.riasec, c.riasecProfile),
      }))
      .sort((a, b) => b.score - a.score);

    expect(['web-developer', 'dev-explore']).toContain(ranked[0].id);
    expect(ranked[0].score).toBeGreaterThan(ranked[ranked.length - 1].score);
  });
});
