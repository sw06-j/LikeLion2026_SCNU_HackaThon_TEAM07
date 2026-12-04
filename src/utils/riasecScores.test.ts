import { describe, expect, it } from 'vitest';
import { RIASEC_KEYS, type RiasecKey } from '../types/career';
import { riasecScoresFromAnswers } from './riasecScores';

// 48문항: 유형마다 8문항 (R,I,A,S,E,C 교대)
const QUESTIONS = Array.from({ length: 48 }, (_, i) => ({ id: i + 1, type: RIASEC_KEYS[i % 6] as RiasecKey }));

describe('riasecScoresFromAnswers', () => {
  it('유형별 8문항 합 (전부 1점 → 8, 전부 5점 → 40)', () => {
    const ones = Object.fromEntries(QUESTIONS.map((q) => [q.id, 1]));
    const fives = Object.fromEntries(QUESTIONS.map((q) => [q.id, 5]));
    expect(riasecScoresFromAnswers(QUESTIONS, ones)).toEqual({ R: 8, I: 8, A: 8, S: 8, E: 8, C: 8 });
    expect(riasecScoresFromAnswers(QUESTIONS, fives)).toEqual({ R: 40, I: 40, A: 40, S: 40, E: 40, C: 40 });
  });
  it('유형마다 다른 점수', () => {
    const by: Record<RiasecKey, number> = { R: 2, I: 4, A: 3, S: 5, E: 2, C: 1 };
    const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, by[q.type]]));
    expect(riasecScoresFromAnswers(QUESTIONS, answers)).toEqual({ R: 16, I: 32, A: 24, S: 40, E: 16, C: 8 });
  });
});
