import {
  CareerTree,
  JobMatchInfo,
  STAT_KEYS,
  StatKey,
  Stats,
  TreeNode,
  UnlockedTitle,
} from '../types/career';

export const EMPTY_STATS: Stats = {
  theory: 0,
  practice: 0,
  problemSolving: 0,
  creativity: 0,
  communication: 0,
  aiLiteracy: 0,
};

/**
 * Pure function: Recalculates `unlocked` status for all COMPOSITE nodes from scratch
 * using Bottom-Up DAG traversal. Guarantees cascading lock-off when a LEAF is unchecked.
 */
export function evaluateTree(tree: CareerTree): CareerTree {
  const nodeMap = new Map<string, TreeNode>();
  for (const node of tree.nodes) {
    nodeMap.set(node.id, node);
  }

  // Memoized maps for this evaluation pass
  const satisfied = new Map<string, boolean>();
  const conditionsMetMap = new Map<string, boolean>();
  const visiting = new Set<string>();

  const isNodeSatisfied = (nodeId: string): boolean => {
    if (satisfied.has(nodeId)) {
      return satisfied.get(nodeId)!;
    }

    const node = nodeMap.get(nodeId);
    if (!node) {
      return false;
    }

    if (node.type === 'LEAF') {
      const val = Boolean(node.checked);
      satisfied.set(nodeId, val);
      return val;
    }

    // Cycle guard for safety
    if (visiting.has(nodeId)) {
      return false;
    }
    visiting.add(nodeId);

    const conditions = node.unlockConditions ?? [];
    // OR of ANDs: at least one AND-group must be non-empty and fully satisfied
    const conditionsMet =
      conditions.length > 0 &&
      conditions.some(
        (andGroup) =>
          andGroup.length > 0 && andGroup.every((depId) => isNodeSatisfied(depId))
      );

    conditionsMetMap.set(nodeId, conditionsMet);

    // If a composite node has its own mastery quiz, it unlocks only after conditionsMet AND quizPassed
    const unlocked = conditionsMet && (node.quiz ? Boolean(node.quizPassed) : true);

    visiting.delete(nodeId);
    satisfied.set(nodeId, unlocked);
    return unlocked;
  };

  // Evaluate in ascending tier order (Bottom-Up: tier 0 -> tier 1 -> tier 2 -> tier 3...)
  const sortedIds = [...tree.nodes]
    .sort((a, b) => a.tier - b.tier)
    .map((n) => n.id);

  for (const id of sortedIds) {
    isNodeSatisfied(id);
  }

  const nextNodes: TreeNode[] = tree.nodes.map((node) => {
    if (node.type === 'LEAF') {
      return {
        ...node,
        checked: Boolean(node.checked),
      };
    }
    const conditionsMet = Boolean(conditionsMetMap.get(node.id));
    return {
      ...node,
      unlocked: Boolean(satisfied.get(node.id)),
      // Reset quizPassed if lower-tier conditions are no longer satisfied (cascading lock-off)
      ...(node.quiz ? { quizPassed: conditionsMet ? Boolean(node.quizPassed) : false } : {}),
    };
  });

  return {
    ...tree,
    nodes: nextNodes,
  };
}

/**
 * Checks whether a COMPOSITE node's unlockConditions are currently satisfied
 * (regardless of whether its optional mastery quiz has been passed yet).
 */
export function areCompositeConditionsMet(
  node: TreeNode,
  nodeMap: Map<string, TreeNode>
): boolean {
  if (node.type !== 'COMPOSITE') return false;
  const conditions = node.unlockConditions ?? [];
  return (
    conditions.length > 0 &&
    conditions.some(
      (andGroup) =>
        andGroup.length > 0 &&
        andGroup.every((depId) => isNodeActive(nodeMap.get(depId)))
    )
  );
}

/**
 * Pure function: Marks a COMPOSITE node's optional mastery quiz as passed
 * ONLY if its unlockConditions are currently satisfied, then re-evaluates the DAG.
 */
export function passCompositeQuiz(
  tree: CareerTree,
  nodeId: string
): CareerTree {
  const nodeMap = new Map(tree.nodes.map((n) => [n.id, n]));
  const target = nodeMap.get(nodeId);
  if (
    !target ||
    target.type !== 'COMPOSITE' ||
    !target.quiz ||
    !areCompositeConditionsMet(target, nodeMap)
  ) {
    return tree;
  }

  const updatedTree: CareerTree = {
    ...tree,
    nodes: tree.nodes.map((node) =>
      node.id === nodeId ? { ...node, quizPassed: true } : node
    ),
  };

  return evaluateTree(updatedTree);
}

/**
 * Returns the canonical global skill identifier for cross-career sharing.
 */
export function getNodeSkillKey(node: TreeNode): string {
  return (node.skillCode ?? node.id).trim();
}

/**
 * Hydrates any CareerTree with the user's globally unlocked skill IDs (cross-career transfer!),
 * then runs Bottom-Up DAG evaluation so shared skills automatically light up across careers.
 */
export function hydrateTreeWithGlobalSkills(
  tree: CareerTree,
  unlockedSkillIds: Iterable<string>
): CareerTree {
  const skillSet = new Set(unlockedSkillIds);

  const hydratedNodes: TreeNode[] = tree.nodes.map((node) => {
    const key = getNodeSkillKey(node);
    if (node.type === 'LEAF') {
      return {
        ...node,
        checked: skillSet.has(key) || Boolean(node.checked),
      };
    }
    if (node.quiz && skillSet.has(key)) {
      return {
        ...node,
        quizPassed: true,
      };
    }
    return { ...node };
  });

  return evaluateTree({
    ...tree,
    nodes: hydratedNodes,
  });
}

/**
 * Extracts all currently unlocked job/master titles from an evaluated CareerTree.
 */
export function extractUnlockedTitles(tree: CareerTree): UnlockedTitle[] {
  return tree.nodes
    .filter(
      (n) =>
        n.type === 'COMPOSITE' &&
        Boolean(n.requiredMinStats) &&
        Boolean(n.unlocked)
    )
    .map((n) => ({
      id: getNodeSkillKey(n),
      label: n.label,
    }));
}

/**
 * Pure function: Toggles a LEAF node's checked state and re-evaluates the entire DAG.
 * Strictly ignores COMPOSITE nodes (Read-only business rule).
 */
export function toggleLeafNode(
  tree: CareerTree,
  nodeId: string,
  nextChecked?: boolean
): CareerTree {
  const target = tree.nodes.find((n) => n.id === nodeId);
  if (!target || target.type !== 'LEAF') {
    return tree;
  }

  const updatedTree: CareerTree = {
    ...tree,
    nodes: tree.nodes.map((node) =>
      node.id === nodeId
        ? {
            ...node,
            checked: nextChecked !== undefined ? nextChecked : !node.checked,
          }
        : node
    ),
  };

  return evaluateTree(updatedTree);
}

/**
 * Checks whether a specific node is currently active (checked for LEAF, unlocked for COMPOSITE).
 */
export function isNodeActive(node: TreeNode | undefined): boolean {
  if (!node) return false;
  return node.type === 'LEAF' ? Boolean(node.checked) : Boolean(node.unlocked);
}

/**
 * Calculates the user's current 6-axis stats from baseStats + checked LEAF nodes' weights.
 * Clamped to [0, 100].
 */
export function calculateCurrentStats(
  tree: CareerTree,
  baseStats: Stats = EMPTY_STATS
): Stats {
  const result: Stats = { ...baseStats };

  for (const node of tree.nodes) {
    if (node.type === 'LEAF' && node.checked && node.statsWeight) {
      for (const key of STAT_KEYS) {
        const delta = node.statsWeight[key] ?? 0;
        result[key] = Math.min(100, Math.max(0, Math.round(result[key] + delta)));
      }
    }
  }

  return result;
}

/**
 * Computes stat achievement rate (0~100%) against a target job's requiredMinStats.
 */
export function calculateStatAchievementRate(
  currentStats: Stats,
  requiredMinStats: Stats
): number {
  let ratioSum = 0;
  let activeAxes = 0;

  for (const key of STAT_KEYS) {
    const req = requiredMinStats[key];
    if (req > 0) {
      ratioSum += Math.min(1, currentStats[key] / req);
      activeAxes += 1;
    }
  }

  if (activeAxes === 0) return 100;
  return Math.round((ratioSum / activeAxes) * 100);
}

/**
 * Computes condition progress (0~100%) for a COMPOSITE node based on its best OR-branch.
 */
export function calculateConditionProgress(
  node: TreeNode,
  nodeMap: Map<string, TreeNode>
): number {
  if (node.type === 'LEAF') {
    return node.checked ? 100 : 0;
  }
  const conditions = node.unlockConditions ?? [];
  if (conditions.length === 0) return 0;

  let bestBranchRatio = 0;
  for (const andGroup of conditions) {
    if (andGroup.length === 0) continue;
    let sum = 0;
    for (const depId of andGroup) {
      const dep = nodeMap.get(depId);
      if (!dep) continue;
      if (isNodeActive(dep)) {
        sum += 1;
      } else if (dep.type === 'COMPOSITE') {
        // Partial credit for sub-composite progress
        sum += (calculateConditionProgress(dep, nodeMap) / 100) * 0.7;
      }
    }
    const ratio = sum / andGroup.length;
    if (ratio > bestBranchRatio) {
      bestBranchRatio = ratio;
    }
  }

  return Math.round(Math.min(1, bestBranchRatio) * 100);
}

/**
 * Returns all final job nodes (COMPOSITE nodes with requiredMinStats) ranked by match score.
 */
export function getJobMatchInfos(
  tree: CareerTree,
  currentStats: Stats
): JobMatchInfo[] {
  const nodeMap = new Map<string, TreeNode>(tree.nodes.map((n) => [n.id, n]));

  const jobNodes = tree.nodes.filter(
    (n) => n.type === 'COMPOSITE' && Boolean(n.requiredMinStats)
  );

  const infos: JobMatchInfo[] = jobNodes.map((node) => {
    const unlocked = Boolean(node.unlocked);
    const conditionProgress = unlocked
      ? 100
      : calculateConditionProgress(node, nodeMap);
    const statAchievementRate = node.requiredMinStats
      ? calculateStatAchievementRate(currentStats, node.requiredMinStats)
      : conditionProgress;

    const overallMatchScore = Math.round(
      conditionProgress * 0.65 + statAchievementRate * 0.35
    );

    return {
      node,
      unlocked,
      conditionProgress,
      statAchievementRate,
      overallMatchScore,
    };
  });

  // Sort: unlocked first, then highest overallMatchScore, then conditionProgress
  return infos.sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (b.overallMatchScore !== a.overallMatchScore) {
      return b.overallMatchScore - a.overallMatchScore;
    }
    return b.conditionProgress - a.conditionProgress;
  });
}

/**
 * Returns top N lacking stats compared to requiredMinStats.
 */
export function getLackingStats(
  currentStats: Stats,
  requiredMinStats: Stats,
  topN = 2
): { key: StatKey; current: number; required: number; deficit: number }[] {
  return STAT_KEYS.map((key) => ({
    key,
    current: currentStats[key],
    required: requiredMinStats[key],
    deficit: Math.max(0, requiredMinStats[key] - currentStats[key]),
  }))
    .filter((item) => item.deficit > 0)
    .sort((a, b) => b.deficit - a.deficit)
    .slice(0, topN);
}

const VALID_LEAF_CATEGORIES = new Set([
  'CERTIFICATION',
  'EXAM',
  'EXPERIENCE',
  'ARTIFACT',
]);

const FORBIDDEN_VAGUE_PATTERNS = [
  '꾸미기',
  '열정',
  '감각 기르기',
  '마인드셋',
  '센스',
];

export interface ValidationOptions {
  strictQuality?: boolean;
}

/**
 * Validates CareerTree structural integrity and (optionally) strict leaf quality:
 * - Unique node IDs
 * - All edge endpoints exist
 * - All unlockConditions node IDs exist
 * - No cycles in edges or unlockConditions (strict DAG)
 * - (strictQuality) Every LEAF node has category, verificationCriteria, officialSource, and a valid quiz
 */
export function validateCareerTree(
  tree: CareerTree,
  options: ValidationOptions = {}
): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const idSet = new Set<string>();

  if (!tree.nodes || tree.nodes.length === 0) {
    errors.push('트리에 노드가 존재하지 않습니다.');
    return { valid: false, errors };
  }

  for (const node of tree.nodes) {
    if (!node.id) {
      errors.push('빈 ID를 가진 노드가 있습니다.');
      continue;
    }
    if (idSet.has(node.id)) {
      errors.push(`중복된 노드 ID: ${node.id}`);
    }
    idSet.add(node.id);

    if (options.strictQuality && node.type === 'LEAF') {
      if (!node.category || !VALID_LEAF_CATEGORIES.has(node.category)) {
        errors.push(
          `리프 노드(${node.id})에 유효한 category(CERTIFICATION|EXAM|EXPERIENCE|ARTIFACT)가 없습니다.`
        );
      }
      if (
        !node.verificationCriteria ||
        node.verificationCriteria.trim().length < 6
      ) {
        errors.push(
          `리프 노드(${node.id})에 객관적 달성 기준(verificationCriteria)이 누락되었습니다.`
        );
      }
      if (!node.officialSource || node.officialSource.trim().length < 2) {
        errors.push(
          `리프 노드(${node.id})에 공식 출처/기관(officialSource)이 누락되었습니다.`
        );
      }
      for (const badWord of FORBIDDEN_VAGUE_PATTERNS) {
        if (node.label.includes(badWord)) {
          errors.push(
            `리프 노드(${node.id}) 제목에 주관적/추상적 표현("${badWord}")이 포함되었습니다.`
          );
        }
      }
      // Strict Atomicity check: 1 LEAF = 1 single skill/cert/exam (forbid compound joiners like "+", " / ", " · ", " & ")
      const normalizedLabel = node.label
        .replace(/CI\/CD|TCP\/IP|UI\/UX|P&L|ES6\+|92점\+|90점\+|85점\+|90\+|6개월\+|10회\+|2급\+/g, '');
      if (/\s[+/·&]\s|\//.test(normalizedLabel)) {
        errors.push(
          `리프 노드(${node.id}) 제목("${node.label}")에 2개 이상의 기술/자격이 결합되어 있습니다(원자성 위반). 각 기술을 별도의 단일 리프 노드로 분리하세요.`
        );
      }
      if (!node.quiz) {
        errors.push(`리프 노드(${node.id})에 검증 퀴즈(quiz)가 누락되었습니다.`);
      }
      if (node.statsWeight) {
        for (const key of STAT_KEYS) {
          const val = node.statsWeight[key] ?? 0;
          if (val > 50 || val < 0) {
            errors.push(
              `리프 노드(${node.id})의 스탯 가중치(${key}: ${val})가 허용 범위(0~50)를 벗어났습니다.`
            );
          }
        }
      }
    }

    // Validate quiz structure on ANY node (both LEAF and COMPOSITE) if present
    if (options.strictQuality && node.quiz) {
      const { question, options: opts, correctIndex, explanation } = node.quiz;
      if (!question || question.trim().length < 8) {
        errors.push(`노드(${node.id})의 퀴즈 질문이 너무 짧습니다.`);
      }
      if (!Array.isArray(opts) || opts.length < 3) {
        errors.push(
          `노드(${node.id})의 퀴즈 선택지는 최소 3개 이상이어야 합니다.`
        );
      }
      if (
        typeof correctIndex !== 'number' ||
        !Array.isArray(opts) ||
        correctIndex < 0 ||
        correctIndex >= opts.length
      ) {
        errors.push(
          `노드(${node.id})의 퀴즈 correctIndex(${correctIndex})가 범위를 벗어났습니다.`
        );
      }
      if (!explanation || explanation.trim().length < 6) {
        errors.push(`노드(${node.id})의 퀴즈 해설(explanation)이 누락되었습니다.`);
      }
    }
  }

  // Validate edges
  const edgeAdj = new Map<string, string[]>();
  for (const edge of tree.edges ?? []) {
    if (!idSet.has(edge.source)) {
      errors.push(`존재하지 않는 Edge source ID: ${edge.source}`);
    }
    if (!idSet.has(edge.target)) {
      errors.push(`존재하지 않는 Edge target ID: ${edge.target}`);
    }
    if (edge.source === edge.target) {
      errors.push(`자기 참조 Edge 발견: ${edge.source}`);
    }
    const list = edgeAdj.get(edge.source) ?? [];
    list.push(edge.target);
    edgeAdj.set(edge.source, list);
  }

  // Validate unlockConditions
  const depAdj = new Map<string, string[]>();
  for (const node of tree.nodes) {
    if (node.type === 'COMPOSITE') {
      if (!node.unlockConditions || node.unlockConditions.length === 0) {
        errors.push(`상위 노드(${node.id})에 unlockConditions가 비어 있습니다.`);
      } else {
        for (const andGroup of node.unlockConditions) {
          for (const depId of andGroup) {
            if (!idSet.has(depId)) {
              errors.push(
                `상위 노드(${node.id})가 존재하지 않는 조건 ID(${depId})를 참조합니다.`
              );
            }
            if (depId === node.id) {
              errors.push(`상위 노드(${node.id})가 자기 자신을 해금 조건으로 참조합니다.`);
            }
            const list = depAdj.get(node.id) ?? [];
            list.push(depId);
            depAdj.set(node.id, list);
          }
        }
      }
    }
  }

  // Cycle detection helper (3-color DFS: 0=unvisited, 1=visiting, 2=visited)
  const hasCycle = (adj: Map<string, string[]>, label: string) => {
    const color = new Map<string, number>();
    const dfs = (u: string): boolean => {
      color.set(u, 1);
      for (const v of adj.get(u) ?? []) {
        const c = color.get(v) ?? 0;
        if (c === 1) return true;
        if (c === 0 && dfs(v)) return true;
      }
      color.set(u, 2);
      return false;
    };

    for (const id of idSet) {
      if ((color.get(id) ?? 0) === 0) {
        if (dfs(id)) {
          errors.push(`${label} 그래프에 순환 참조(Cycle)가 존재합니다.`);
          return;
        }
      }
    }
  };

  hasCycle(edgeAdj, 'Edge');
  hasCycle(depAdj, 'unlockConditions');

  return {
    valid: errors.length === 0,
    errors,
  };
}
