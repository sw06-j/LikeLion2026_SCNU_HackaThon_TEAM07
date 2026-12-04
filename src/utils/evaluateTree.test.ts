import { describe, expect, it } from 'vitest';
import {
  calculateCurrentStats,
  evaluateTree,
  getJobMatchInfos,
  hydrateTreeWithGlobalSkills,
  passCompositeQuiz,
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

  it('rejects vague leaf labels, lumped multi-skill leaves, and missing quizzes in strictQuality mode', () => {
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
        {
          id: 'lumped-leaf',
          label: 'React + TypeScript SPA 배포 프로젝트',
          description: '비원자적 노드',
          type: 'LEAF' as const,
          tier: 0,
          checked: false,
          category: 'ARTIFACT' as const,
          verificationCriteria: '배포 완료 1건',
          officialSource: 'React Official Docs',
          quiz: {
            question: '테스트 퀴즈 질문입니다?',
            options: ['A', 'B', 'C'],
            correctIndex: 0,
            explanation: '해설입니다.',
          },
        },
      ],
    };

    const result = validateCareerTree(vagueTree, { strictQuality: true });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('꾸미기'))).toBe(true);
    expect(result.errors.some((e) => e.includes('원자성'))).toBe(true);
    expect(result.errors.some((e) => e.includes('quiz'))).toBe(true);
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

  it('supports 4-tier atomic propagation with Composite Quiz Gate & cascading reset', () => {
    let tree = evaluateTree(DEV_EXPLORE_TREE);

    // 1) Atomic Frontend branch: HTML + React -> exp-mid-fe requires composite quiz -> exp-job-fe
    tree = toggleLeafNode(tree, 'exp-html', true);
    tree = toggleLeafNode(tree, 'exp-react', true);
    expect(tree.nodes.find((n) => n.id === 'exp-mid-fe')?.unlocked).toBe(false); // waiting for composite quiz!
    tree = passCompositeQuiz(tree, 'exp-mid-fe');
    expect(tree.nodes.find((n) => n.id === 'exp-mid-fe')?.unlocked).toBe(true);
    expect(tree.nodes.find((n) => n.id === 'exp-job-fe')?.unlocked).toBe(true);

    // 2) Atomic 4-tier Java -> Backend -> Backend Dev & Fullstack Dev
    tree = toggleLeafNode(tree, 'exp-java-syntax', true);
    tree = toggleLeafNode(tree, 'exp-java-oop', true);
    expect(tree.nodes.find((n) => n.id === 'exp-sub-java')?.unlocked).toBe(false); // waiting for Java composite quiz
    tree = passCompositeQuiz(tree, 'exp-sub-java');
    expect(tree.nodes.find((n) => n.id === 'exp-sub-java')?.unlocked).toBe(true);

    tree = toggleLeafNode(tree, 'exp-http', true);
    tree = passCompositeQuiz(tree, 'exp-mid-be');
    expect(tree.nodes.find((n) => n.id === 'exp-mid-be')?.unlocked).toBe(true);
    expect(tree.nodes.find((n) => n.id === 'exp-job-be')?.unlocked).toBe(true);
    // Tier 4 Master Prestige Title: 풀스택 아키텍트 unlocked!
    expect(tree.nodes.find((n) => n.id === 'exp-master-fs')?.unlocked).toBe(true);

    // 3) Uncheck atomic Java leaf -> cascades lock-off & resets composite quizPassed!
    tree = toggleLeafNode(tree, 'exp-java-oop', false);
    expect(tree.nodes.find((n) => n.id === 'exp-sub-java')?.unlocked).toBe(false);
    expect(tree.nodes.find((n) => n.id === 'exp-sub-java')?.quizPassed).toBe(false);
    expect(tree.nodes.find((n) => n.id === 'exp-mid-be')?.unlocked).toBe(false);
    expect(tree.nodes.find((n) => n.id === 'exp-job-be')?.unlocked).toBe(false);
    expect(tree.nodes.find((n) => n.id === 'exp-master-fs')?.unlocked).toBe(false);
    // Frontend job remains unlocked
    expect(tree.nodes.find((n) => n.id === 'exp-job-fe')?.unlocked).toBe(true);

    // 4) Cross-career skill transfer (전직): unlocking SKILL-HTML + SKILL-REACT transfers to DEV_EXPLORE_TREE
    const transferred = hydrateTreeWithGlobalSkills(DEV_EXPLORE_TREE, [
      'SKILL-HTML',
      'SKILL-REACT',
    ]);
    expect(transferred.nodes.find((n) => n.id === 'exp-html')?.checked).toBe(true);
    expect(transferred.nodes.find((n) => n.id === 'exp-react')?.checked).toBe(true);

    const stats = calculateCurrentStats(tree);
    const ranked = getJobMatchInfos(tree, stats);
    expect(ranked[0].node.id).toBe('exp-job-fe');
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
