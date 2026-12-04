import { describe, expect, it } from 'vitest';
import { AXES, DATA, GRAPH, axisLabel } from '../data';
import { recommendCareers, resolveCareer } from './career';
import { diagnose } from './diagnosis';

const route = (s: string) => resolveCareer(s, DATA.jobs);

describe('FN-02 진로 분기', () => {
  it.each([
    ['프론트엔드 개발자', 'FIXED', 'frontend'],
    ['백앤드', 'FIXED', 'backend'],
    ['데이터 분석가', 'FIXED', 'data'],
    ['AI 서비스 개발자', 'FIXED', 'ai-service'],
    ['웹 개발자', 'OPEN', 'web'],
    ['개발자', 'OPEN', 'developer'],
    ['게임 개발자', 'OPEN', 'developer'],
    ['IT', 'OPEN', 'developer'],
  ])('"%s" → %s %s', (input, kind, jobId) => {
    expect(route(input)).toMatchObject({ kind, jobId });
  });

  it('오타는 단정하지 않고 되묻는다', () => {
    expect(route('프롱트엔드')).toMatchObject({ kind: 'SUGGEST', jobIds: ['frontend'] });
  });

  it('미정·빈칸·모르는 직업은 추천으로', () => {
    expect(route('아직 모르겠어요')).toMatchObject({ kind: 'RECOMMEND', reason: 'UNDECIDED' });
    expect(route('  ')).toMatchObject({ kind: 'RECOMMEND', reason: 'EMPTY' });
    expect(route('바리스타')).toMatchObject({ kind: 'RECOMMEND', reason: 'NO_MATCH' });
  });

  it('추천: 관심 분야가 데이터면 데이터 분석가가 1순위, 의존이 큰 사용자에겐 AI 도구 노드부터', () => {
    const c = diagnose(DATA.diagnosis, AXES, { experience: 'c', concept: 'c', build: 'c', debug: 'c', usage: 'c', verify: 'd', interest: 'c' });
    const recs = recommendCareers(c, DATA.jobs, GRAPH, axisLabel);
    expect(recs[0].jobId).toBe('data');
    expect(recs.length).toBe(3);

    const a = diagnose(DATA.diagnosis, AXES, { experience: 'b', concept: 'b', build: 'b', debug: 'a', usage: 'a', verify: 'b', interest: 'a' });
    const recA = recommendCareers(a, DATA.jobs, GRAPH, axisLabel);
    expect(recA[0].jobId).toBe('frontend');
    expect(recA[0].startNodes[0]).toBe('ai-basics');
  });
});
