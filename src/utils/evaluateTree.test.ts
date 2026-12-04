import { describe, expect, it } from 'vitest';
import {
  calculateCurrentStats,
  evaluateTree,
  getJobMatchInfos,
  toggleLeafNode,
  validateCareerTree,
} from './evaluateTree';
import {
  DEV_EXPLORE_TREE,
  KOREAN_TEACHER_TREE,
  MOCK_TREES,
  WEB_DEV_TREE,
} from '../data/mockTrees';

describe('CareerTree Integrity, Quality Harness & Bottom-Up DAG Evaluation', () => {
  it('validates all built-in mock trees with strictQuality enabled (zero errors)', () => {
    for (const [id, tree] of Object.entries(MOCK_TREES)) {
      const result = validateCareerTree(tree, { strictQuality: true });
      expect(result.errors, `Tree ${id} should pass strict quality`).toEqual([]);
      expect(result.valid).toBe(true);
    }
  });

  it('rejects vague leaf labels and missing quizzes in strictQuality mode', () => {
    const vagueTree = {
      ...KOREAN_TEACHER_TREE,
      nodes: [
        ...KOREAN_TEACHER_TREE.nodes,
        {
          id: 'vague-leaf',
          label: 'AI 활용 주방 꾸미기',
          description: '추상적 노드',
          type: 'LEAF' as const,
          tier: 0,
          checked: false,
        },
      ],
    };

    const result = validateCareerTree(vagueTree, { strictQuality: true });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('꾸미기'))).toBe(true);
    expect(result.errors.some((e) => e.includes('quiz'))).toBe(true);
    expect(result.errors.some((e) => e.includes('officialSource'))).toBe(true);
  });

  it('prevents direct clicking/toggling on COMPOSITE nodes (Read-only rule)', () => {
    const before = evaluateTree(WEB_DEV_TREE);
    const after = toggleLeafNode(before, 'web-mid-ui', true);
    const midNode = after.nodes.find((n) => n.id === 'web-mid-ui');
    expect(midNode?.unlocked).toBe(false);
  });

  it('unlocks composite node via OR-of-ANDs and cascades lock-off on uncheck', () => {
    let tree = evaluateTree(WEB_DEV_TREE);

    // Branch 1: html + react -> unlocks web-mid-ui
    tree = toggleLeafNode(tree, 'html', true);
    expect(tree.nodes.find((n) => n.id === 'web-mid-ui')?.unlocked).toBe(false);

    tree = toggleLeafNode(tree, 'react', true);
    expect(tree.nodes.find((n) => n.id === 'web-mid-ui')?.unlocked).toBe(true);

    // Unlock second mid branch: api + ai-debug -> unlocks web-mid-collab AND web-job-junior!
    tree = toggleLeafNode(tree, 'api', true);
    tree = toggleLeafNode(tree, 'ai-debug', true);
    expect(tree.nodes.find((n) => n.id === 'web-mid-collab')?.unlocked).toBe(true);
    expect(tree.nodes.find((n) => n.id === 'web-job-junior')?.unlocked).toBe(true);

    // Uncheck 'html' -> cascading lock-off of web-mid-ui AND web-job-junior!
    tree = toggleLeafNode(tree, 'html', false);
    expect(tree.nodes.find((n) => n.id === 'web-mid-ui')?.unlocked).toBe(false);
    expect(tree.nodes.find((n) => n.id === 'web-job-junior')?.unlocked).toBe(false);
    expect(tree.nodes.find((n) => n.id === 'web-mid-collab')?.unlocked).toBe(true);
  });

  it('supports alternative OR branch: html + css + js unlocks web-mid-ui even without react', () => {
    let tree = evaluateTree(WEB_DEV_TREE);
    tree = toggleLeafNode(tree, 'html', true);
    tree = toggleLeafNode(tree, 'css', true);
    expect(tree.nodes.find((n) => n.id === 'web-mid-ui')?.unlocked).toBe(false);

    tree = toggleLeafNode(tree, 'js', true);
    expect(tree.nodes.find((n) => n.id === 'web-mid-ui')?.unlocked).toBe(true);
  });

  it('dynamically unlocks multiple jobs in OPEN mode and ranks them accurately', () => {
    let tree = evaluateTree(DEV_EXPLORE_TREE);
    tree = toggleLeafNode(tree, 'exp-web', true);
    tree = toggleLeafNode(tree, 'exp-ai-api', true);

    expect(tree.nodes.find((n) => n.id === 'exp-mid-ui')?.unlocked).toBe(true);
    expect(tree.nodes.find((n) => n.id === 'exp-job-fe')?.unlocked).toBe(true);
    expect(tree.nodes.find((n) => n.id === 'exp-job-ai')?.unlocked).toBe(true);
    expect(tree.nodes.find((n) => n.id === 'exp-job-be')?.unlocked).toBe(false);

    const stats = calculateCurrentStats(tree);
    const ranked = getJobMatchInfos(tree, stats);
    expect(ranked[0].unlocked).toBe(true);
    expect(['exp-job-fe', 'exp-job-ai']).toContain(ranked[0].node.id);
  });

  it('detects invalid condition references in validateCareerTree', () => {
    const broken = {
      ...KOREAN_TEACHER_TREE,
      nodes: [
        ...KOREAN_TEACHER_TREE.nodes,
        {
          id: 'broken-node',
          label: 'Broken',
          description: 'Invalid ref',
          type: 'COMPOSITE' as const,
          tier: 1,
          unlockConditions: [['non-existent-id']],
        },
      ],
    };

    const result = validateCareerTree(broken);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('non-existent-id'))).toBe(true);
  });
});
