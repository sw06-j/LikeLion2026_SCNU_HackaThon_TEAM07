/**
 * 손으로 쓰는 JSON 의 안전망. data.test.ts 가 errors 0건을 강제한다.
 * 화면이 깨지는 종류(없는 ID, 순환, 축 키 오타)와 '기획상 모순'(기준선에 닿을 수 없음)을 함께 본다.
 */
import { surveyMax } from './diagnosis';
import { refs } from './conditions';
import { buildGraph, jobView, topoSort } from './graph';
import { addWeights, fillStats } from './stats';
import { normalize } from './career';
import {
  AXIS_IDS,
  type AxesConfig,
  type DiagnosisConfig,
  type GrowthConfig,
  type JobsConfig,
  type NodeMeta,
  type TreeConfig,
  type VerificationConfig,
} from './types';

export interface AppData {
  axes: AxesConfig;
  diagnosis: DiagnosisConfig;
  verification: VerificationConfig;
  tree: TreeConfig;
  jobs: JobsConfig;
  nodesMeta: Record<string, NodeMeta>;
  growth: GrowthConfig;
}

export function validateData(d: AppData) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const axisSet = new Set<string>(AXIS_IDS);

  // 1) 축 정의: JSON 과 코드의 축 목록이 순서까지 같아야 한다
  const jsonAxes = d.axes.axes.map((a) => a.id);
  if (jsonAxes.join() !== AXIS_IDS.join()) errors.push(`axes.json 축(${jsonAxes}) ≠ 코드 AXIS_IDS(${AXIS_IDS})`);

  const checkStats = (where: string, s: Record<string, number> | undefined) => {
    if (!s) return errors.push(`${where}: 기준선이 없어요`);
    for (const a of AXIS_IDS) if (typeof s[a] !== 'number') errors.push(`${where}: ${a} 값이 없어요`);
    for (const k of Object.keys(s)) if (!axisSet.has(k)) errors.push(`${where}: 알 수 없는 축 ${k}`);
  };
  const checkWeights = (where: string, w: Record<string, number> | undefined) => {
    for (const k of Object.keys(w ?? {})) if (!axisSet.has(k)) errors.push(`${where}: 알 수 없는 축 ${k}`);
  };

  // 2) 설문·검증: 보기 ID 중복, 축 키, 축마다 2문항 이상 신호
  for (const [name, qs] of [['diagnosis', d.diagnosis.questions], ['verification', d.verification.questions]] as const) {
    const qIds = qs.map((q) => q.id);
    qIds.filter((id, i) => qIds.indexOf(id) !== i).forEach((id) => errors.push(`${name}: 문항 ID 중복 ${id}`));
    for (const q of qs) {
      const oIds = q.options.map((o) => o.id);
      if (new Set(oIds).size !== oIds.length) errors.push(`${name}.${q.id}: 보기 ID 중복`);
      q.options.forEach((o) => checkWeights(`${name}.${q.id}.${o.id}`, o.weight));
    }
    for (const a of AXIS_IDS) {
      const n = qs.filter((q) => q.options.some((o) => (o.weight?.[a] ?? 0) > 0)).length;
      if (n < 2) errors.push(`${name}: ${a} 축을 재는 문항이 ${n}개뿐이에요 (2개 이상 필요)`);
    }
    if (surveyMax(qs).dependency === 0) errors.push(`${name}: AI 의존 점수를 주는 보기가 없어요`);
  }
  if (d.diagnosis.questions.length < 5 || d.diagnosis.questions.length > 7) warnings.push('자가진단 문항은 5~7개를 권장해요');
  checkStats('diagnosis.starterBaseline', d.diagnosis.starterBaseline.values);
  const maxes = d.diagnosis.dependencyLevels.map((l) => l.max);
  if (Math.max(...maxes) !== 100) errors.push('dependencyLevels: 마지막 등급의 max 는 100 이어야 해요');

  // 3) 트리: 중복 ID, 없는 참조, 순환, 대표 축 = 가장 큰 가중치, skill 은 가중치·가이드 필수
  const nodes = d.tree.nodes;
  const ids = nodes.map((n) => n.id);
  ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => errors.push(`tree: 노드 ID 중복 ${id}`));
  const idSet = new Set(ids);
  for (const n of nodes) {
    for (const r of [...(n.requires ?? []), ...refs(n.conditions)])
      if (!idSet.has(r)) errors.push(`tree.${n.id}: 없는 노드 ${r} 를 조건으로 참조해요`);
    if (refs(n.conditions).some((r) => n.requires?.includes(r))) warnings.push(`tree.${n.id}: requires 와 conditions 에 같은 노드가 있어요`);
    checkWeights(`tree.${n.id}`, n.weight);
    if (n.kind === 'skill') {
      if (!n.weight || !Object.keys(n.weight).length) errors.push(`tree.${n.id}: skill 에 weight 가 없어요`);
      if (!n.axis) errors.push(`tree.${n.id}: 대표 축(axis)이 없어요`);
      else if (n.weight) {
        const top = Math.max(...Object.values(n.weight).map((v) => v ?? 0));
        if ((n.weight[n.axis] ?? 0) !== top) errors.push(`tree.${n.id}: 대표 축 ${n.axis} 가 가장 큰 가중치가 아니에요`);
      }
      if (!d.nodesMeta[n.id]) errors.push(`nodesMeta: ${n.id} 가이드가 없어요`);
    } else {
      if (n.weight) warnings.push(`tree.${n.id}: ${n.kind} 노드의 weight 는 합산하지 않아요`);
      if (!n.requires?.length && !n.conditions) errors.push(`tree.${n.id}: 자동 노드에 조건이 없어요`);
    }
  }
  for (const id of Object.keys(d.nodesMeta)) if (!idSet.has(id)) warnings.push(`nodesMeta: 트리에 없는 노드 ${id}`);
  for (const [id, m] of Object.entries(d.nodesMeta)) {
    if (m.badPatterns.length !== 1) warnings.push(`nodesMeta.${id}: 피해야 할 사용법은 1개를 권장해요`);
    if (m.metacognitionCheck.length < 1 || m.metacognitionCheck.length > 2) errors.push(`nodesMeta.${id}: 메타인지 질문은 1~2개`);
  }
  const { cycle } = topoSort(nodes);
  if (cycle.length) {
    errors.push(`tree: 순환 참조 ${cycle.join(', ')}`);
    return { errors, warnings };
  }

  // 4) 직무: root·targets 참조, 기준선, 키워드 충돌, 기준선 도달 가능성
  const graph = buildGraph(nodes);
  const keywordOwner = new Map<string, string>();
  for (const [jobId, job] of Object.entries(d.jobs.jobs)) {
    for (const k of [job.label, ...job.keywords].map(normalize)) {
      const owner = keywordOwner.get(k);
      if (owner && owner !== jobId) errors.push(`jobs: 키워드 "${k}" 가 ${owner} / ${jobId} 둘 다에 있어요`);
      keywordOwner.set(k, jobId);
    }
    if (job.mode === 'FIXED') {
      if (!job.root || graph.nodes.get(job.root)?.kind !== 'job') {
        errors.push(`jobs.${jobId}: root 는 job 노드여야 해요`);
        continue;
      }
      checkStats(`jobs.${jobId}.minBaseline`, job.minBaseline);
      for (const r of job.recommended ?? []) if (!idSet.has(r)) errors.push(`jobs.${jobId}: 추천 노드 ${r} 가 없어요`);
      // 진단 최저점(floor)에서 시작해도 FIXED 화면의 노드를 다 끝내면 기준선에 닿아야 한다
      const view = jobView(graph, { ...job, id: jobId });
      const reach = addWeights(fillStats(d.diagnosis.scoring.floor), [...view.visible].map((id) => graph.nodes.get(id)?.weight));
      for (const a of AXIS_IDS)
        if (job.minBaseline && reach[a] < job.minBaseline[a])
          errors.push(`jobs.${jobId}: 화면의 노드를 다 끝내도 ${a} ${reach[a]} < 기준 ${job.minBaseline[a]}`);
      const requiredOnly = addWeights(fillStats(d.diagnosis.scoring.floor), [...view.required].map((id) => graph.nodes.get(id)?.weight));
      const short = AXIS_IDS.filter((a) => job.minBaseline && requiredOnly[a] < job.minBaseline[a]);
      if (short.length) warnings.push(`jobs.${jobId}: 필수 경로만으로는 ${short.join(', ')} 기준 미달 → 추천 노드로 채움`);
    } else {
      if (job.root !== null) errors.push(`jobs.${jobId}: OPEN 진로의 root 는 null 이어야 해요`);
      if (!job.targets?.length) errors.push(`jobs.${jobId}: OPEN 진로에 targets 가 없어요`);
      for (const t of job.targets ?? [])
        if (d.jobs.jobs[t]?.mode !== 'FIXED') errors.push(`jobs.${jobId}: target ${t} 는 FIXED 직무여야 해요`);
    }
  }

  // 5) 성장: 티어 레벨 연속, 보상 티어 존재
  const levels = d.growth.tiers.map((t) => t.level).sort((a, b) => a - b);
  levels.forEach((lv, i) => lv !== i + 1 && errors.push(`growth: 티어 레벨은 1부터 연속이어야 해요 (${levels})`));
  for (const r of d.growth.rewards) if (!levels.includes(r.tier)) errors.push(`growth.rewards.${r.id}: 없는 티어 ${r.tier}`);

  return { errors, warnings };
}
