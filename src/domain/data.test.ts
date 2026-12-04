import { describe, expect, it } from 'vitest';
import { DATA, GRAPH, JOBS } from '../data';
import { careerView, deriveEdges, jobView } from './graph';
import { validateData } from './validate';

describe('정적 JSON 데이터 (REQ-08)', () => {
  it('검증 오류가 0건이다', () => {
    const { errors, warnings } = validateData(DATA);
    if (warnings.length) console.info('참고:', warnings);
    expect(errors).toEqual([]);
  });

  it('FIXED 프론트엔드 화면에는 Python 갈래가 끼어들지 않는다 (최소 경로)', () => {
    const view = jobView(GRAPH, JOBS.frontend);
    expect(view.visible.has('python')).toBe(false);
    expect(view.visible.has('ts') && view.visible.has('testing')).toBe(true); // OR 두 갈래는 모두 보인다
    expect(view.roots).toEqual(['job-frontend']);
  });

  it('FIXED 백엔드는 Node·Python 두 경로를 모두 보여 준다', () => {
    const view = jobView(GRAPH, JOBS.backend);
    expect(view.visible.has('server-node')).toBe(true);
    expect(view.visible.has('server-py')).toBe(true);
  });

  it('OPEN 개발자 탐색은 루트가 하나가 아니라 후보 직무 4개다', () => {
    const view = careerView(GRAPH, JOBS, 'developer');
    expect(view.roots).toHaveLength(4);
  });

  it('간선은 조건식에서 만들어지고, OR 갈래는 alternative 로 표시된다', () => {
    const view = jobView(GRAPH, JOBS.frontend);
    const edges = deriveEdges(GRAPH, view.visible);
    expect(edges.find((e) => e.id === 'ts->job-frontend')?.kind).toBe('alternative');
    expect(edges.find((e) => e.id === 'fe-state->job-frontend')?.kind).toBe('required');
    expect(edges.every((e) => view.visible.has(e.source) && view.visible.has(e.target))).toBe(true);
  });
});
