import {
  BookRecommendation,
  ExamScheduleInfo,
  TreeNode,
} from '../types/career';
import { getNodeSkillKey } from '../utils/evaluateTree';

export interface StudyResourceBundle {
  examSchedule?: ExamScheduleInfo;
  books: BookRecommendation[];
}

const kyoboSearch = (keyword: string) =>
  `https://search.kyobobook.co.kr/search?keyword=${encodeURIComponent(keyword)}`;

const SKILL_STUDY_RESOURCES: Record<string, StudyResourceBundle> = {
  // ================= IT / 개발 =================
  'SKILL-HTML': {
    books: [
      {
        title: 'Do it! HTML+CSS+자바스크립트 웹 표준의 정석',
        author: '고경희 · 이지스퍼블리싱',
        purchaseUrl: kyoboSearch('Do it HTML CSS 자바스크립트 웹 표준의 정석'),
        coverTone: 'cyan',
      },
    ],
  },
  'SKILL-CSS': {
    books: [
      {
        title: 'CSS 설계 실전 가이드',
        author: '한스 · 위키북스',
        purchaseUrl: kyoboSearch('CSS 설계 실전 가이드'),
        coverTone: 'blue',
      },
    ],
  },
  'SKILL-JS': {
    books: [
      {
        title: '모던 자바스크립트 Deep Dive',
        author: '이웅모 · 위키북스',
        purchaseUrl: kyoboSearch('모던 자바스크립트 Deep Dive'),
        coverTone: 'amber',
      },
    ],
  },
  'SKILL-REACT': {
    books: [
      {
        title: '모던 리액트 Deep Dive',
        author: '김용찬 · 위키북스',
        purchaseUrl: kyoboSearch('모던 리액트 Deep Dive'),
        coverTone: 'cyan',
      },
    ],
  },
  'SKILL-JAVA-SYNTAX': {
    books: [
      {
        title: 'Java의 정석 (기초편/표준)',
        author: '남궁성 · 도우출판',
        purchaseUrl: kyoboSearch('Java의 정석 남궁성'),
        coverTone: 'rose',
      },
    ],
  },
  'SKILL-JAVA-OOP': {
    books: [
      {
        title: '오브젝트 (코드로 이해하는 객체지향 설계)',
        author: '조영호 · 위키북스',
        purchaseUrl: kyoboSearch('오브젝트 조영호 위키북스'),
        coverTone: 'violet',
      },
    ],
  },
  'SKILL-HTTP': {
    examSchedule: {
      examName: '정보처리기사 정기시험',
      scheduleText: '연 3회 정기 시행 (필기 2·5·8월 / 실기 4·7·11월 · Q-Net 원서접수)',
      officialUrl: 'https://www.q-net.or.kr',
    },
    books: [
      {
        title: '그림으로 배우는 Http & Network Basic',
        author: '우에노 센 · 영진닷컴',
        purchaseUrl: kyoboSearch('그림으로 배우는 Http Network Basic'),
        coverTone: 'blue',
      },
      {
        title: '시나공 정보처리기사 필기/실기',
        author: '길벗 R&D · 길벗',
        purchaseUrl: kyoboSearch('시나공 정보처리기사'),
        coverTone: 'emerald',
      },
    ],
  },
  'SKILL-SQLD': {
    examSchedule: {
      examName: 'SQLD (SQL 개발자) 국가공인 자격',
      scheduleText: '연 4회 정기 시행 (3월 · 5월 · 8월 · 11월 / 약 1개월 전 데이터자격검정 접수)',
      officialUrl: 'https://www.dataq.or.kr',
    },
    books: [
      {
        title: 'SQL 자격검정 실전문제 (노랭이)',
        author: '한국데이터산업진흥원',
        purchaseUrl: kyoboSearch('SQL 자격검정 실전문제 한국데이터산업진흥원'),
        coverTone: 'amber',
      },
      {
        title: '유선배 SQL개발자(SQLD) 과외노트',
        author: '정미나 · 시대고시기획',
        purchaseUrl: kyoboSearch('유선배 SQLD 과외노트'),
        coverTone: 'cyan',
      },
    ],
  },
  'SKILL-LINUX': {
    examSchedule: {
      examName: '리눅스마스터 2급 국가공인 자격',
      scheduleText: '연 4회 정기 시행 (1차 온라인 수시 / 2차 3·6·9·12월 토요일 오프라인)',
      officialUrl: 'https://www.ihd.or.kr',
    },
    books: [
      {
        title: '이기적 리눅스마스터 2급 기본서',
        author: '최인호 · 영진닷컴',
        purchaseUrl: kyoboSearch('이기적 리눅스마스터 2급'),
        coverTone: 'emerald',
      },
    ],
  },
  'SKILL-NETWORK': {
    examSchedule: {
      examName: '네트워크관리사 2급 국가공인 자격',
      scheduleText: '연 4회 정기 시행 (필기 2·5·8·11월 / 실기 4·7·10·12월 · ICQA 접수)',
      officialUrl: 'https://www.icqa.or.kr',
    },
    books: [
      {
        title: '이기적 네트워크관리사 1·2급 필기/실기',
        author: '홍태성 · 영진닷컴',
        purchaseUrl: kyoboSearch('이기적 네트워크관리사 2급'),
        coverTone: 'blue',
      },
    ],
  },
  'SKILL-DOCKER': {
    books: [
      {
        title: '도커 교과서 (컨테이너 기초부터 CI/CD까지)',
        author: '엘튼 스톤맨 · 길벗',
        purchaseUrl: kyoboSearch('도커 교과서 길벗'),
        coverTone: 'cyan',
      },
    ],
  },
  'SKILL-OWASP': {
    books: [
      {
        title: '웹 해킹 & 보안 완벽 가이드 (OWASP 중심)',
        author: '위키북스 / 에이콘',
        purchaseUrl: kyoboSearch('OWASP 웹 보안 취약점 진단'),
        coverTone: 'rose',
      },
    ],
  },
  'SKILL-CRYPTO': {
    examSchedule: {
      examName: '정보보안기사 국가기술자격',
      scheduleText: '연 3회 정기 시행 (Q-Net 원서접수 · 필기 3·6·9월 / 실기 5·8·11월)',
      officialUrl: 'https://www.q-net.or.kr',
    },
    books: [
      {
        title: '알기사 정보보안기사 필기·실기',
        author: '조현준 · 정훈사',
        purchaseUrl: kyoboSearch('알기사 정보보안기사'),
        coverTone: 'violet',
      },
    ],
  },
  'SKILL-PYTHON': {
    books: [
      {
        title: '혼자 공부하는 파이썬',
        author: '윤인성 · 한빛미디어',
        purchaseUrl: kyoboSearch('혼자 공부하는 파이썬 윤인성'),
        coverTone: 'emerald',
      },
    ],
  },
  'SKILL-ADSP': {
    examSchedule: {
      examName: 'ADsP (데이터분석 준전문가) 국가공인 자격',
      scheduleText: '연 4회 정기 시행 (2월 · 5월 · 8월 · 11월 / 약 1개월 전 Kdata 접수)',
      officialUrl: 'https://www.dataq.or.kr',
    },
    books: [
      {
        title: '데이터에듀 ADsP 데이터분석 준전문가 (민트책)',
        author: '윤종식 · 데이터에듀',
        purchaseUrl: kyoboSearch('데이터에듀 ADsP'),
        coverTone: 'cyan',
      },
    ],
  },
  'SKILL-LLM-API': {
    books: [
      {
        title: 'AI 엔지니어링 (파운데이션 모델 기반 앱 설계)',
        author: '칩 후옌 · 한빛미디어',
        purchaseUrl: kyoboSearch('AI 엔지니어링 한빛미디어'),
        coverTone: 'violet',
      },
    ],
  },

  // ================= 한식 요리사 =================
  'SKILL-KR-COOK-WRITTEN': {
    examSchedule: {
      examName: '한식조리기능사 필기 (상시검정)',
      scheduleText: '연중 상시 시행 (주 1~2회 CBT 시험 · Q-Net 매주 목요일 원서접수)',
      officialUrl: 'https://www.q-net.or.kr',
    },
    books: [
      {
        title: '이기적 한식조리기능사 필기 기본서 + 기출문제',
        author: '영진닷컴',
        purchaseUrl: kyoboSearch('이기적 한식조리기능사 필기'),
        coverTone: 'amber',
      },
    ],
  },
  'SKILL-KR-COOK-PRACTICAL': {
    examSchedule: {
      examName: '한식조리기능사 실기 (상시검정)',
      scheduleText: '연중 상시 시행 (필기 합격 후 2년 내 응시 · Q-Net 매주 수시 접수)',
      officialUrl: 'https://www.q-net.or.kr',
    },
    books: [
      {
        title: '2026 한식조리기능사 실기 31가지 핵심 레시피',
        author: '성안당 / 크라운출판사',
        purchaseUrl: kyoboSearch('한식조리기능사 실기 31'),
        coverTone: 'rose',
      },
    ],
  },
  'SKILL-KR-COOK-IND': {
    examSchedule: {
      examName: '한식조리산업기사 정기시험',
      scheduleText: '연 3회 정기 시행 (Q-Net 정기기사·산업기사 일정 기준)',
      officialUrl: 'https://www.q-net.or.kr',
    },
    books: [
      {
        title: '조리산업기사 필기·실기 한권으로 끝내기',
        author: '크라운출판사',
        purchaseUrl: kyoboSearch('조리산업기사 필기 실기'),
        coverTone: 'amber',
      },
    ],
  },
  'SKILL-FOOD-HYGIENE': {
    examSchedule: {
      examName: '식품위생교육 & 보건증 (연중 상시)',
      scheduleText: '보건소/병원 상시 발급(유효기간 1년) · 한국외식업중앙회 온라인 수시 수료',
      officialUrl: 'https://www.kfoodedu.or.kr',
    },
    books: [
      {
        title: '외식업 HACCP 및 식품위생 실무 매뉴얼',
        author: '식품의약품안전처 기준',
        purchaseUrl: kyoboSearch('외식업 HACCP 식품위생'),
        coverTone: 'emerald',
      },
    ],
  },
  'SKILL-MENU-BOM': {
    books: [
      {
        title: '식당 원가관리와 메뉴 엔지니어링 실무',
        author: '외식경영 전문서',
        purchaseUrl: kyoboSearch('식당 원가관리 레시피북'),
        coverTone: 'amber',
      },
    ],
  },

  // ================= 9급 공무원 =================
  'SKILL-KR-READING': {
    examSchedule: {
      examName: '국가직·지방직 9급 / 수능 평가원',
      scheduleText: '국가직 9급 4월 필기(2월 접수) · 지방직 9급 6월 필기(3월 접수) · 수능 11월',
      officialUrl: 'https://www.gosi.kr',
    },
    books: [
      {
        title: '이선재 선재국어 기출실록 (추론·독해 개편 대비)',
        author: '이선재 · 에스티유니타스',
        purchaseUrl: kyoboSearch('선재국어 기출실록'),
        coverTone: 'blue',
      },
    ],
  },
  'SKILL-GOV-ENG': {
    examSchedule: {
      examName: '국가직·지방직 9급 공개경쟁채용',
      scheduleText: '국가직 4월 필기(2월 원서접수) · 지방직 6월 필기(3월 원서접수)',
      officialUrl: 'https://www.gosi.kr',
    },
    books: [
      {
        title: '이동욱·이동기 공무원 영어 기출문제집 (신유형 반영)',
        author: '이동기 · 에스티유니타스',
        purchaseUrl: kyoboSearch('이동기 공무원 영어 기출'),
        coverTone: 'cyan',
      },
    ],
  },
  'SKILL-KR-HISTORY': {
    examSchedule: {
      examName: '한국사능력검정시험 (심화)',
      scheduleText: '연 4회 정기 시행 (2월 · 5월 · 8월 · 10월 · 약 1개월 전 원서접수)',
      officialUrl: 'https://www.historyexam.go.kr',
    },
    books: [
      {
        title: '큰별쌤 최태성의 별★별한국사 한능검 심화(1·2·3급)',
        author: '최태성 · 이투스북',
        purchaseUrl: kyoboSearch('최태성 별별한국사 심화'),
        coverTone: 'amber',
      },
    ],
  },
  'SKILL-ADMIN-LAW': {
    examSchedule: {
      examName: '국가직·지방직 9급 행정법총론',
      scheduleText: '국가직 4월 / 지방직 6월 필기 시행 (사이버국가고시센터 공고)',
      officialUrl: 'https://www.gosi.kr',
    },
    books: [
      {
        title: '써니(박준철) 행정법총론 기출문제집',
        author: '박준철 · 에스티유니타스',
        purchaseUrl: kyoboSearch('써니 행정법총론 기출문제집'),
        coverTone: 'violet',
      },
    ],
  },
  'SKILL-PUBLIC-ADMIN': {
    examSchedule: {
      examName: '국가직·지방직 9급 행정학개론',
      scheduleText: '국가직 4월 / 지방직 6월 필기 시행 (사이버국가고시센터 공고)',
      officialUrl: 'https://www.gosi.kr',
    },
    books: [
      {
        title: '신용한 행정학 기출문제집',
        author: '신용한 · 메가공무원',
        purchaseUrl: kyoboSearch('신용한 행정학 기출문제집'),
        coverTone: 'blue',
      },
    ],
  },
  'SKILL-COM-EXCEL': {
    examSchedule: {
      examName: '컴퓨터활용능력 1급 (상시검정)',
      scheduleText: '연중 상시 시행 (대한상공회의소 코참패스 앱/웹에서 매일 수시 접수)',
      officialUrl: 'https://license.korcham.net',
    },
    books: [
      {
        title: '시나공 컴퓨터활용능력 1급 필기·실기',
        author: '길벗 R&D · 길벗',
        purchaseUrl: kyoboSearch('시나공 컴퓨터활용능력 1급'),
        coverTone: 'emerald',
      },
    ],
  },

  // ================= 국어강사 =================
  'SKILL-KR-TEACHER-CERT': {
    examSchedule: {
      examName: '국어능력인증시험(ToKL) / 교원임용',
      scheduleText: 'ToKL 연 5회 정기 시행 (1·3·5·8·11월) · 중등 임용 11월 1차',
      officialUrl: 'https://www.tokl.or.kr',
    },
    books: [
      {
        title: 'KBS 한국어능력시험 / ToKL 국어능력인증시험 기출문제집',
        author: '한국언어문화연구원',
        purchaseUrl: kyoboSearch('ToKL 국어능력인증시험 기출'),
        coverTone: 'violet',
      },
    ],
  },
  'SKILL-KR-GRAMMAR': {
    examSchedule: {
      examName: '한국어교육능력검정시험 (한국어교원 3급)',
      scheduleText: '연 1회 정기 시행 (필기 8월 · 면접 11월 / Q-Net 원서접수)',
      officialUrl: 'https://www.q-net.or.kr',
    },
    books: [
      {
        title: '외국어로서의 한국어교육능력검정시험 한권으로 끝내기',
        author: '시대고시기획',
        purchaseUrl: kyoboSearch('한국어교육능력검정시험 기출'),
        coverTone: 'emerald',
      },
    ],
  },
};

/**
 * Returns exam schedule + recommended reference books for any LEAF node.
 * Prefers explicit node-level data (e.g., from LLM Grounding), then skillCode catalog,
 * and guarantees a live bookstore recommendation fallback for every LEAF node.
 */
export function getStudyResourcesForNode(node: TreeNode): StudyResourceBundle {
  const key = getNodeSkillKey(node);
  const catalog = SKILL_STUDY_RESOURCES[key];

  const examSchedule = node.examSchedule ?? catalog?.examSchedule;
  const books =
    node.recommendedBooks && node.recommendedBooks.length > 0
      ? node.recommendedBooks
      : catalog?.books && catalog.books.length > 0
        ? catalog.books
        : [
            {
              title: `${node.label} 실전 가이드 & 기출 참고서`,
              author: node.officialSource ?? '교보문고 추천 도서 검색',
              purchaseUrl: kyoboSearch(node.label),
              coverTone: 'cyan' as const,
            },
          ];

  return { examSchedule, books };
}
