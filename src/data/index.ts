/**
 * 정적 JSON(REQ-08)을 읽어 타입을 붙이는 단 하나의 입구. 화면·스토어는 여기서만 데이터를 가져간다.
 * 구조 검증은 src/domain/validate.ts (테스트에서 errors 0건 강제, 개발 모드에서는 콘솔 경고).
 */
import axesJson from './axes.json';
import diagnosisJson from './diagnosis.json';
import verificationJson from './verification.json';
import treeJson from './tree.json';
import jobsJson from './jobs.json';
import nodesMetaJson from './nodesMeta.json';
import growthJson from './growth.json';
import { buildGraph } from '../domain/graph';
import { validateData, type AppData } from '../domain/validate';
import type {
  AxesConfig,
  AxisId,
  DiagnosisConfig,
  GrowthConfig,
  JobDef,
  JobsConfig,
  NodeMeta,
  TreeConfig,
  VerificationConfig,
} from '../domain/types';

const rawJobs = jobsJson as unknown as Omit<JobsConfig, 'jobs'> & { jobs: Record<string, Omit<JobDef, 'id'>> };

export const DATA: AppData = {
  axes: axesJson as unknown as AxesConfig,
  diagnosis: diagnosisJson as unknown as DiagnosisConfig,
  verification: verificationJson as unknown as VerificationConfig,
  tree: treeJson as unknown as TreeConfig,
  jobs: {
    ...rawJobs,
    // 키를 id 로도 넣어 둔다 (jobs[jobId].id === jobId)
    jobs: Object.fromEntries(Object.entries(rawJobs.jobs).map(([id, job]) => [id, { ...job, id }])),
  },
  nodesMeta: (nodesMetaJson as unknown as { nodes: Record<string, NodeMeta> }).nodes,
  growth: growthJson as unknown as GrowthConfig,
};

export const AXES = DATA.axes.axes;
export const GRAPH = buildGraph(DATA.tree.nodes);
export const JOBS = DATA.jobs.jobs;

export const axisLabel = (id: AxisId) => AXES.find((a) => a.id === id)?.label ?? id;
export const nodeLabel = (id: string) => GRAPH.nodes.get(id)?.label ?? id;
export const jobOfRoot = (rootId: string) => Object.values(JOBS).find((j) => j.root === rootId);
export const dependencyLabel = (id: string) => DATA.diagnosis.dependencyLevels.find((l) => l.id === id)?.label ?? id;

if (import.meta.env?.DEV) {
  const { errors, warnings } = validateData(DATA);
  if (errors.length) console.error('[data] JSON 검증 오류', errors);
  if (warnings.length) console.info('[data] 참고', warnings);
}
