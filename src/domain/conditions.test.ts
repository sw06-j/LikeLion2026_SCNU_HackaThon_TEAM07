/**
 * DAG 해금 — 사용자 지침의 예: react = js && (html || css)
 * 테스트 3개(불충족 / 부분 충족 / 충족) + 재귀 전파 · 해제 연쇄 · 순환 감지
 */
import { describe, expect, it } from 'vitest';
import { describe as describeCond, evaluate, explain, unlockConditionOf } from './conditions';
import { buildGraph, computeStates, missingFor, toggleNode } from './graph';
import type { TreeNodeDef } from './types';

const NODES: TreeNodeDef[] = [
  { id: 'html', label: 'HTML', kind: 'skill', axis: 'implementation', weight: { implementation: 10 } },
  { id: 'css', label: 'CSS', kind: 'skill', axis: 'implementation', weight: { implementation: 10 } },
  { id: 'js', label: 'JS', kind: 'skill', axis: 'implementation', weight: { implementation: 10 } },
  // requires = AND 목록, conditions = OR/AND 혼합식 → js && (html || css)
  { id: 'react', label: 'React', kind: 'skill', axis: 'implementation', weight: { implementation: 10 }, requires: ['js'], conditions: { any: ['html', 'css'] } },
  { id: 'job', label: '프론트엔드', kind: 'job', requires: ['react'] },
];
const graph = buildGraph(NODES);
const state = (checked: string[], id: string) => computeStates(graph, new Set(checked)).get(id);

describe('조건 평가 + 해금', () => {
  it('① 불충족: html·css 만 끝내면 react 는 잠겨 있다 (AND 쪽 js 가 빠짐)', () => {
    expect(state(['html', 'css'], 'react')).toBe('locked');
    const r = toggleNode(graph, new Set(['html', 'css']), 'react');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.missing).toEqual(['js']); // 무엇이 빠졌는지 알려 준다
  });

  it('② 부분 충족: js 만 끝내면 OR 쪽(html 또는 css)이 비어 여전히 잠김', () => {
    expect(state(['js'], 'react')).toBe('locked');
    expect(missingFor(graph, new Set(['js']), 'react')).toHaveLength(1); // html 이나 css 중 하나만 더
  });

  it('③ 충족: js + css → react 열림, 어떤 조합으로 열렸는지 설명된다', () => {
    expect(state(['js', 'css'], 'react')).toBe('available');
    const cond = unlockConditionOf(NODES[3]);
    expect(explain(cond, (x) => ['js', 'css'].includes(x))).toEqual(['js', 'css']);
    expect(describeCond(cond, (x) => x.toUpperCase())).toBe('JS + (HTML 또는 CSS)');
  });

  it('재귀 전파: react 를 체크하면 그 위 job 이 자동 도달, js 해제 시 react·job 이 함께 꺼진다', () => {
    let checked = new Set(['js', 'html']);
    const r1 = toggleNode(graph, checked, 'react');
    expect(r1.ok).toBe(true);
    if (r1.ok) checked = r1.next;
    expect(computeStates(graph, checked).get('job')).toBe('reached');

    const r2 = toggleNode(graph, checked, 'js');
    expect(r2.ok && r2.removed).toEqual(['js', 'react']);
    if (r2.ok) expect(computeStates(graph, r2.next).get('job')).toBe('locked');
  });

  it('자동 노드(job)는 직접 체크할 수 없다', () => {
    const r = toggleNode(graph, new Set(), 'job');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('AUTO');
  });

  it('순환이 있으면 그래프를 만들 때 바로 알려 준다', () => {
    expect(() =>
      buildGraph([
        { id: 'a', label: 'A', kind: 'skill', requires: ['b'] },
        { id: 'b', label: 'B', kind: 'skill', requires: ['a'] },
      ])
    ).toThrow(/순환/);
  });

  it('evaluate: 조건이 없으면 참, 빈 목록 AND 는 참, 빈 OR 은 거짓', () => {
    expect(evaluate(undefined, () => false)).toBe(true);
    expect(evaluate({ all: [] }, () => false)).toBe(true);
    expect(evaluate({ any: [] }, () => true)).toBe(false);
  });
});
