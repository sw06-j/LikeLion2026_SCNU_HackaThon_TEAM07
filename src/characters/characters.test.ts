import { describe, expect, it } from 'vitest';
import { STAT_KEYS, type Stats } from '../types/career';
import {
  CHARACTERS,
  DEFAULT_CHARACTER_ID,
  characterById,
  characterComment,
  sanitizeCharacterId,
  strongestAndWeakest,
} from './characters';

describe('학습 캐릭터', () => {
  it('3종, ID 중복 없음, 강조 축은 6대 역량 StatKey 안, animStyle 은 정해진 값', () => {
    expect(CHARACTERS.map((c) => c.id)).toEqual(['cat', 'tree', 'sheep']);
    for (const c of CHARACTERS) {
      expect(c.emphasizeAxes.length).toBe(2);
      expect(c.emphasizeAxes.every((a) => STAT_KEYS.includes(a))).toBe(true);
      expect(['float', 'sway', 'steady']).toContain(c.animStyle);
    }
  });

  it('세 캐릭터의 강조 축은 6축을 겹치지 않게 나눠 갖는다', () => {
    const all = CHARACTERS.flatMap((c) => c.emphasizeAxes).sort();
    expect(all).toEqual([...STAT_KEYS].sort());
  });

  it('냥이만 마스코트로 그린다', () => {
    expect(CHARACTERS.filter((c) => c.mascot).map((c) => c.id)).toEqual(['cat']);
  });

  it('모르는 ID 는 기본 캐릭터로, 저장값 복원 시에도 걸러진다', () => {
    expect(characterById('dragon').id).toBe(DEFAULT_CHARACTER_ID);
    expect(sanitizeCharacterId('dragon')).toBe(DEFAULT_CHARACTER_ID);
    expect(sanitizeCharacterId(null)).toBe(DEFAULT_CHARACTER_ID);
    expect(sanitizeCharacterId('sheep')).toBe('sheep');
  });

  it('약점 축을 강조하는 캐릭터면 잘 맞는다고 말한다 (기본 라벨은 STAT_LABELS)', () => {
    const tree = characterById('tree');
    const line = characterComment(tree, 'practice', 'theory');
    expect(line).toContain('가장 낮은 축');
    expect(line).toContain('기초 이론');
  });

  it('강점 축을 강조하면 강점 문구, 둘 다 아니면 강조 축을 알려 준다', () => {
    const cat = characterById('cat');
    expect(characterComment(cat, 'practice', 'theory')).toContain('이미 강점');
    expect(characterComment(cat, 'communication', 'theory')).toContain('실무 숙련도·창의/응용력');
  });

  it('강점·약점은 목표 기준 대비 차이로 고른다', () => {
    const current: Stats = { theory: 40, practice: 80, problemSolving: 50, creativity: 50, communication: 50, aiLiteracy: 50 };
    const required: Stats = { theory: 70, practice: 60, problemSolving: 50, creativity: 50, communication: 50, aiLiteracy: 50 };
    expect(strongestAndWeakest(current, required)).toEqual({ strongest: 'practice', weakest: 'theory' });
  });
});
