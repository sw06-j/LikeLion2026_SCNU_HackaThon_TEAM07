import {
  CareerSurveyNumericPayload,
  LikertScore,
  RIASEC_KEYS,
  RiasecKey,
  RiasecScores,
  STAT_KEYS,
  Stats,
} from '../types/career';

export interface RiasecQuestionItem {
  code: string; // R1~C8
  type: RiasecKey;
  displayOrder: number; // 1~48 (R->I->A->S->E->C 교대 제시)
  content: string; // 한국어 문항
  original: string; // Armstrong et al. (2008) 원문
}

export type SurveyResponseMap = Record<string, LikertScore>;

export const SURVEY_INSTRUCTION =
  '아래 활동을 직업으로 한다고 상상해 보세요. 할 줄 아는지는 생각하지 말고, 얼마나 하고 싶은지만 답해 주세요.';

export const SURVEY_SOURCE_ATTRIBUTION =
  '본 흥미검사 문항은 Armstrong, Allison & Rounds(2008)의 공개 도메인 RIASEC 척도를 번역·수정한 것입니다.';

export const LIKERT_SCALE_OPTIONS: {
  score: LikertScore;
  label: string;
  shortLabel: string;
}[] = [
  { score: 1, label: '전혀 하고 싶지 않다', shortLabel: '전혀 아님' },
  { score: 2, label: '별로 하고 싶지 않다', shortLabel: '별로 아님' },
  { score: 3, label: '보통이다', shortLabel: '보통' },
  { score: 4, label: '조금 하고 싶다', shortLabel: '조금 하고 싶음' },
  { score: 5, label: '매우 하고 싶다', shortLabel: '매우 하고 싶음' },
];

export interface RiasecTypeProfile {
  key: RiasecKey;
  name: string;
  keywords: string;
  favoriteActivities: string;
  representativeJobs: string;
  aiEraPoint: string;
}

export const RIASEC_TYPE_PROFILES: Record<RiasecKey, RiasecTypeProfile> = {
  R: {
    key: 'R',
    name: '현실형 (R)',
    keywords: '실용적, 솔직함, 끈기, 손재주',
    favoriteActivities: '도구·기계를 다루고 몸으로 직접 만들고 고치는 일',
    representativeJobs: '기계·설비 엔지니어, 전기기사, 시공 기술자, 정비사, 로봇·드론 운용자',
    aiEraPoint:
      '현장의 물리적 작업은 AI가 대신하기 어렵지만, 단순 조립·검사는 자동화 대상입니다. 스마트팩토리·로봇 운용 역량을 더하면 유리합니다.',
  },
  I: {
    key: 'I',
    name: '탐구형 (I)',
    keywords: '논리적, 호기심, 분석적, 독립적',
    favoriteActivities: '원리를 파고들고 자료를 분석해 답을 찾는 일',
    representativeJobs: '연구원, 데이터 과학자, 소프트웨어 엔지니어, 의사·약사',
    aiEraPoint:
      'AI가 조사·분석 속도를 크게 높여 주는 증강형 영역입니다. AI 결과를 검증하는 능력이 핵심 경쟁력이 됩니다.',
  },
  A: {
    key: 'A',
    name: '예술형 (A)',
    keywords: '창의적, 감성적, 자유로움, 개성',
    favoriteActivities: '아이디어를 글·그림·소리·공연으로 표현하는 일',
    representativeJobs: 'UX/UI 디자이너, 작가·카피라이터, 영상 PD, 작곡가, 공연 기획자',
    aiEraPoint:
      '생성형 AI가 초안 제작을 빠르게 대신하므로, 콘셉트를 잡고 결과를 고르는 기획력·안목이 차별점이 됩니다.',
  },
  S: {
    key: 'S',
    name: '사회형 (S)',
    keywords: '공감, 친절, 협력, 책임감',
    favoriteActivities: '사람을 가르치고 돕고 돌보는 일',
    representativeJobs: '교사, 상담사, 간호사, 사회복지사, HR 담당자',
    aiEraPoint:
      '관계와 돌봄은 대체가 어렵지만 단순 응대는 챗봇이 맡아 갑니다. AI로 행정을 줄이고 사람에게 집중하는 방향이 유리합니다.',
  },
  E: {
    key: 'E',
    name: '진취형 (E)',
    keywords: '설득력, 리더십, 자신감, 도전적',
    favoriteActivities: '사람을 이끌고 설득하고 목표를 달성하는 일',
    representativeJobs: '영업·마케팅, 경영 기획, PM, 창업가',
    aiEraPoint:
      '판단·협상·책임은 사람의 몫으로 남습니다. AI가 만든 분석을 바탕으로 빠르게 결정하는 능력이 중요해집니다.',
  },
  C: {
    key: 'C',
    name: '관습형 (C)',
    keywords: '꼼꼼함, 체계적, 성실, 정확성',
    favoriteActivities: '정해진 규칙에 따라 자료를 정리·기록·관리하는 일',
    representativeJobs: '회계·세무, 사무 행정, 금융 사무, 품질 관리, 데이터 관리자',
    aiEraPoint:
      '급여·청구·기록 같은 정형 사무는 자동화 영향을 가장 크게 받습니다. 데이터 관리와 자동화 도구 운용 쪽으로 역량을 넓히는 것을 추천합니다.',
  },
};

const RAW_QUESTIONS: RiasecQuestionItem[] = [
  // R (현실형)
  { code: 'R1', type: 'R', displayOrder: 1, content: '출하 전 부품의 품질을 검사한다', original: 'Test the quality of parts before shipment' },
  { code: 'R2', type: 'R', displayOrder: 7, content: '벽돌을 쌓거나 타일을 붙인다', original: 'Lay brick or tile' },
  { code: 'R3', type: 'R', displayOrder: 13, content: '건설 현장에서 중장비를 운전한다', original: 'Work on an offshore oil-drilling rig' },
  { code: 'R4', type: 'R', displayOrder: 19, content: '전자 부품을 조립한다', original: 'Assemble electronic parts' },
  { code: 'R5', type: 'R', displayOrder: 25, content: '공장에서 금속 가공 기계를 다룬다', original: 'Operate a grinding machine in a factory' },
  { code: 'R6', type: 'R', displayOrder: 31, content: '고장 난 수도꼭지를 고친다', original: 'Fix a broken faucet' },
  { code: 'R7', type: 'R', displayOrder: 37, content: '공장에서 제품을 조립한다', original: 'Assemble products in a factory' },
  { code: 'R8', type: 'R', displayOrder: 43, content: '주택에 바닥재를 시공한다', original: 'Install flooring in houses' },

  // I (탐구형)
  { code: 'I1', type: 'I', displayOrder: 2, content: '인체의 구조를 연구한다', original: 'Study the structure of the human body' },
  { code: 'I2', type: 'I', displayOrder: 8, content: '동물의 행동을 연구한다', original: 'Study animal behavior' },
  { code: 'I3', type: 'I', displayOrder: 14, content: '식물이나 동물을 연구한다', original: 'Do research on plants or animals' },
  { code: 'I4', type: 'I', displayOrder: 20, content: '새로운 치료법이나 의료 시술을 개발한다', original: 'Develop a new medical treatment or procedure' },
  { code: 'I5', type: 'I', displayOrder: 26, content: '생물학 연구를 수행한다', original: 'Conduct biological research' },
  { code: 'I6', type: 'I', displayOrder: 32, content: '고래 같은 해양 생물을 연구한다', original: 'Study whales and other types of marine life' },
  { code: 'I7', type: 'I', displayOrder: 38, content: '생물학 실험실에서 일한다', original: 'Work in a biology lab' },
  { code: 'I8', type: 'I', displayOrder: 44, content: '바다 밑 지형 지도를 만든다', original: 'Make a map of the bottom of an ocean' },

  // A (예술형)
  { code: 'A1', type: 'A', displayOrder: 3, content: '합창단을 지휘한다', original: 'Conduct a musical choir' },
  { code: 'A2', type: 'A', displayOrder: 9, content: '연극을 연출한다', original: 'Direct a play' },
  { code: 'A3', type: 'A', displayOrder: 15, content: '잡지에 실릴 그림이나 디자인을 만든다', original: 'Design artwork for magazines' },
  { code: 'A4', type: 'A', displayOrder: 21, content: '노래를 만든다', original: 'Write a song' },
  { code: 'A5', type: 'A', displayOrder: 27, content: '책이나 희곡을 쓴다', original: 'Write books or plays' },
  { code: 'A6', type: 'A', displayOrder: 33, content: '악기를 연주한다', original: 'Play a musical instrument' },
  { code: 'A7', type: 'A', displayOrder: 39, content: '영화나 TV 프로그램에서 스턴트 연기를 한다', original: 'Perform stunts for a movie or television show' },
  { code: 'A8', type: 'A', displayOrder: 45, content: '연극 무대 세트를 디자인한다', original: 'Design sets for plays' },

  // S (사회형)
  { code: 'S1', type: 'S', displayOrder: 4, content: '사람들에게 진로 상담을 해 준다', original: 'Give career guidance to people' },
  { code: 'S2', type: 'S', displayOrder: 10, content: '비영리 단체에서 자원봉사를 한다', original: 'Do volunteer work at a non-profit organization' },
  { code: 'S3', type: 'S', displayOrder: 16, content: '알코올·도박 등 중독 문제를 겪는 사람을 돕는다', original: 'Help people who have problems with drugs or alcohol' },
  { code: 'S4', type: 'S', displayOrder: 22, content: '한 사람에게 맞춤 운동법을 가르친다', original: 'Teach an individual an exercise routine' },
  { code: 'S5', type: 'S', displayOrder: 28, content: '가족 문제로 힘들어하는 사람을 돕는다', original: 'Help people with family-related problems' },
  { code: 'S6', type: 'S', displayOrder: 34, content: '방과 후 교실에서 아이들의 활동을 지도한다', original: 'Supervise the activities of children at a camp' },
  { code: 'S7', type: 'S', displayOrder: 40, content: '아이들에게 글 읽기를 가르친다', original: 'Teach children how to read' },
  { code: 'S8', type: 'S', displayOrder: 46, content: '노인의 일상생활을 돕는다', original: 'Help elderly people with their daily activities' },

  // E (진취형)
  { code: 'E1', type: 'E', displayOrder: 5, content: '고객에게 보험이나 금융 상품을 판매한다', original: 'Sell restaurant franchises to individuals' },
  { code: 'E2', type: 'E', displayOrder: 11, content: '백화점에서 상품을 판매한다', original: 'Sell merchandise at a department store' },
  { code: 'E3', type: 'E', displayOrder: 17, content: '호텔 운영을 총괄한다', original: 'Manage the operations of a hotel' },
  { code: 'E4', type: 'E', displayOrder: 23, content: '미용실이나 이발소를 운영한다', original: 'Operate a beauty salon or barber shop' },
  { code: 'E5', type: 'E', displayOrder: 29, content: '대기업에서 한 부서를 이끈다', original: 'Manage a department within a large company' },
  { code: 'E6', type: 'E', displayOrder: 35, content: '옷 가게를 운영한다', original: 'Manage a clothing store' },
  { code: 'E7', type: 'E', displayOrder: 41, content: '아파트 매매를 중개한다', original: 'Sell houses' },
  { code: 'E8', type: 'E', displayOrder: 47, content: '카페를 창업해 운영한다', original: 'Run a toy store' },

  // C (관습형)
  { code: 'C1', type: 'C', displayOrder: 6, content: '사무실의 월 급여 지급 업무를 처리한다', original: 'Generate the monthly payroll checks for an office' },
  { code: 'C2', type: 'C', displayOrder: 12, content: '바코드 스캐너로 매장 재고를 조사한다', original: 'Inventory supplies using a hand-held computer' },
  { code: 'C3', type: 'C', displayOrder: 18, content: '컴퓨터 프로그램으로 고객 청구서를 만든다', original: 'Use a computer program to generate customer bills' },
  { code: 'C4', type: 'C', displayOrder: 24, content: '직원 인사 기록을 관리한다', original: 'Maintain employee records' },
  { code: 'C5', type: 'C', displayOrder: 30, content: '통계 등 수치 자료를 계산하고 기록한다', original: 'Compute and record statistical and other numerical data' },
  { code: 'C6', type: 'C', displayOrder: 36, content: '장부의 수입·지출 금액을 맞춰 본다', original: 'Operate a calculator' },
  { code: 'C7', type: 'C', displayOrder: 42, content: '고객의 은행 거래를 처리한다', original: 'Handle customers\' bank transactions' },
  { code: 'C8', type: 'C', displayOrder: 48, content: '물품 입출고 기록을 관리한다', original: 'Keep shipping and receiving records' },
];

/**
 * 원 검사 제시 순서(displayOrder 1~48: R->I->A->S->E->C 교대)로 정렬된 48문항
 */
export const STANDARD_SURVEY_ITEMS: RiasecQuestionItem[] = [...RAW_QUESTIONS].sort(
  (a, b) => a.displayOrder - b.displayOrder
);

export const QUESTIONS_PER_PAGE = 6;
export const TOTAL_SURVEY_PAGES = STANDARD_SURVEY_ITEMS.length / QUESTIONS_PER_PAGE; // 8페이지

/**
 * 48문항 모두 응답했는지 검증합니다.
 */
export function isSurveyComplete(responses: SurveyResponseMap): boolean {
  return STANDARD_SURVEY_ITEMS.every((item) => {
    const val = responses[item.code];
    return val !== undefined && val >= 1 && val <= 5;
  });
}

/**
 * 48문항 전부 동일한 점수로 응답했는지 검사합니다 (성의 응답 재확인용).
 */
export function isAllSameResponse(responses: SurveyResponseMap): boolean {
  if (!isSurveyComplete(responses)) return false;
  const first = responses[STANDARD_SURVEY_ITEMS[0].code];
  return STANDARD_SURVEY_ITEMS.every((item) => responses[item.code] === first);
}

/**
 * 표준 진로 설문조사 파이프라인 진입점.
 * 48문항 응답을 유형별(R, I, A, S, E, C) 8문항 합산 점수(8~40)로 변환하여
 * 설문 원문 없이 정확히 6개의 순수 수치만 반환합니다.
 */
export function runCareerSurveyPipeline(
  responses: SurveyResponseMap
): CareerSurveyNumericPayload {
  const scores: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const item of STANDARD_SURVEY_ITEMS) {
    const raw = responses[item.code] ?? 3;
    const clamped = Math.min(5, Math.max(1, Math.round(raw)));
    scores[item.type] += clamped;
  }

  return scores;
}

export interface HollandCodeAnalysis {
  rankedTypes: RiasecKey[]; // 1~6위 정렬된 유형
  top3Types: RiasecKey[]; // 상위 3개 유형
  hollandCode: string; // 예: "IAS" 또는 완전 동점 시 "I/A·S"
  primaryDisplayCode: string; // 1~2위 강조 표기 (예: "IA" 또는 "I/A")
  isFlatProfile: boolean; // 최고점 - 최저점 < 8 ("흥미가 아직 뚜렷하지 않음")
  isLowInterest: boolean; // 최고점 <= 20 ("제시된 활동 전반에 흥미가 낮음")
}

/**
 * 6개 수치(8~40)와 선택적 원응답(동점 시 5점 개수 비교용)으로 홀랜드 코드 및 예외 안내 판정.
 */
export function analyzeHollandCode(
  scores: RiasecScores,
  responses?: SurveyResponseMap
): HollandCodeAnalysis {
  const fiveCounts: Record<RiasecKey, number> = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  };

  if (responses) {
    for (const item of STANDARD_SURVEY_ITEMS) {
      if (responses[item.code] === 5) {
        fiveCounts[item.type] += 1;
      }
    }
  }

  const rankedTypes = [...RIASEC_KEYS].sort((a, b) => {
    if (scores[b] !== scores[a]) return scores[b] - scores[a];
    if (fiveCounts[b] !== fiveCounts[a]) return fiveCounts[b] - fiveCounts[a];
    return RIASEC_KEYS.indexOf(a) - RIASEC_KEYS.indexOf(b);
  });

  const isExactTie = (a: RiasecKey, b: RiasecKey) =>
    scores[a] === scores[b] && fiveCounts[a] === fiveCounts[b];

  const top3Types = rankedTypes.slice(0, 3);

  // 완전 동점 시 "/"로 병기 (예: "I/A")
  const formatChain = (types: RiasecKey[]): string => {
    if (types.length === 0) return '';
    let out = types[0];
    for (let i = 1; i < types.length; i++) {
      out += isExactTie(types[i - 1], types[i]) ? `/${types[i]}` : types[i];
    }
    return out;
  };

  const values = RIASEC_KEYS.map((k) => scores[k]);
  const maxScore = Math.max(...values);
  const minScore = Math.min(...values);

  return {
    rankedTypes,
    top3Types,
    hollandCode: formatChain(top3Types),
    primaryDisplayCode: formatChain(rankedTypes.slice(0, 2)),
    isFlatProfile: maxScore - minScore < 8,
    isLowInterest: maxScore <= 20,
  };
}

/**
 * 노션 문서 표준 직업 일치도 공식:
 * 일치도(%) = (sum_{t in U ∩ J} w_U(t) * w_J(t)) / 14 * 100
 * 순위 가중치: 1위 3점, 2위 2점, 3위 1점 (직업 코드가 2자리면 3위 가중치 0)
 */
export function calculateHollandJobMatch(
  userScores: RiasecScores,
  jobHollandCode: string
): number {
  const { top3Types } = analyzeHollandCode(userScores);
  const weights = [3, 2, 1];

  const userWeights = new Map<RiasecKey, number>();
  top3Types.forEach((key, idx) => {
    userWeights.set(key, weights[idx] ?? 0);
  });

  const jobTypes = jobHollandCode
    .toUpperCase()
    .split('')
    .filter((ch): ch is RiasecKey => RIASEC_KEYS.includes(ch as RiasecKey))
    .slice(0, 3);

  let dotProduct = 0;
  jobTypes.forEach((key, idx) => {
    const wJob = weights[idx] ?? 0;
    const wUser = userWeights.get(key) ?? 0;
    dotProduct += wUser * wJob;
  });

  return Math.round((dotProduct / 14) * 100);
}

/**
 * 6개 RIASEC 수치(8~40)를 스킬트리 레이더 차트 초기 베이스 스탯(8~45)으로 파생 변환합니다.
 * (스토어에는 6개 수치만 저장하고, 필요 시 순수 함수로 산출)
 */
export function deriveBaseStatsFromRiasec(riasec: RiasecScores): Stats {
  // 8~40 점수를 0~100으로 정규화
  const norm = (key: RiasecKey) => ((riasec[key] - 8) / 32) * 100;

  const raw100: Record<keyof Stats, number> = {
    theory: norm('I') * 0.65 + norm('C') * 0.35,
    practice: norm('R') * 0.7 + norm('E') * 0.3,
    problemSolving: norm('I') * 0.6 + norm('R') * 0.25 + norm('C') * 0.15,
    creativity: norm('A') * 0.75 + norm('I') * 0.15 + norm('E') * 0.1,
    communication: norm('S') * 0.65 + norm('E') * 0.35,
    aiLiteracy: norm('I') * 0.5 + norm('C') * 0.25 + norm('A') * 0.25,
  };

  const result = {} as Stats;
  for (const key of STAT_KEYS) {
    const scaled = Math.round(8 + (raw100[key] / 100) * 37);
    result[key] = Math.min(45, Math.max(8, scaled));
  }
  return result;
}
