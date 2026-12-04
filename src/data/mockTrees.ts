import { CareerTree, RiasecScores } from '../types/career';

export const KOREAN_TEACHER_TREE: CareerTree = {
  id: 'korean-teacher',
  mode: 'FIXED',
  title: '국어강사 테크트리',
  nodes: [
    // Tier 0: LEAF (Credible certifications, exams, practical experience & artifacts)
    {
      id: 'kr-lit',
      label: '중등 정교사(2급) 국어 / ToKL 2급+',
      description:
        '국어교육 교원자격 또는 국가공인 국어능력인증시험(ToKL) 2급 이상을 취득해 교과 전문성을 공적으로 증명합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '중등학교 정교사(2급) 국어 자격증 또는 ToKL 2급 이상(160점+) 성적표 보유',
      officialSource: '교육부 / 한국언어문화연구원 (ToKL)',
      statsWeight: { theory: 24, communication: 14, creativity: 10 },
      quiz: {
        question:
          '현대시 분석에서 시적 화자의 태도를 파악할 때 가장 우선적으로 근거 삼아야 할 텍스트 요소는 무엇인가요?',
        options: [
          '작가의 생애와 개인적 일화',
          '시어·어조·서술어에 드러난 정서와 대응 방식',
          '동시대 다른 시인의 대표작 주제',
          '작품이 수록된 시집의 발행 연도',
        ],
        correctIndex: 1,
        explanation:
          '문학 작품 해석의 1차 근거는 내재적 관점(텍스트 자체의 시어, 어조, 종결어미 등)이며, 외재적 요소는 보조 근거로 활용해야 합니다.',
      },
      aiGuide: {
        badPrompt: '윤동주의 서시 작품 해석과 출제 포인트 정리해줘.',
        goodPrompt:
          '내가 윤동주 <서시>의 화자 정서를 "부끄러움에서 다짐으로의 전환"이라고 분석했는데, 1~4행의 시어 대비 관점에서 내가 놓친 해석이나 반론 가능한 지점을 질문 형태로 3가지만 짚어줘.',
        tip: 'AI에게 해석본을 통째로 받으면 수업 중 돌발 질문에 대응할 수 없습니다. 본인이 먼저 작품을 분석한 뒤 AI를 비평 파트너로 활용하세요.',
      },
    },
    {
      id: 'kr-grammar',
      label: '한국어교원 3급 / 국어문법론 이수',
      description:
        '음운 변동, 형태소, 통사론 및 한글맞춤법 규범을 학문적 체계에 맞춰 정확히 검증·설명할 수 있는 자격을 갖춥니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국어교원 3급(양성과정+검정시험) 취득 또는 대학 국어문법론·국어학개론 B+ 이상 이수',
      officialSource: '문화체육관광부 / 국립국어원',
      statsWeight: { theory: 26, problemSolving: 18 },
      quiz: {
        question:
          '표준발음법상 단어 "국물[궁물]"과 "신라[실라]"에서 일어나는 음운 변동 조합으로 올바른 것은?',
        options: [
          '국물: 구개음화 / 신라: 비음화',
          '국물: 비음화 / 신라: 유음화',
          '국물: 된소리되기 / 신라: 거센소리되기',
          '국물: 탈락 / 신라: 첨가',
        ],
        correctIndex: 1,
        explanation:
          '"국물"은 파열음 ㄱ이 비음 ㅁ 앞에서 비음 ㅇ으로 바뀌는 비음화, "신라"는 ㄴ이 유음 ㄹ 앞에서 ㄹ로 바뀌는 유음화입니다.',
      },
      aiGuide: {
        badPrompt: '음운 변동 4가지 개념 표로 요약해줘.',
        goodPrompt:
          '학생들이 비음화와 유음화를 자주 헷갈려 해. 두 현상의 조음 위치·방법 차이를 중학생 눈높이 비유로 설명하려는데, 내 설명 초안에 국립국어원 표준발음법 기준 오류가 있는지 검수해줘.',
        tip: '문법은 암기가 아니라 체계입니다. AI에게 헷갈리는 예외 단어 퀴즈를 내달라고 요청해 스스로 풀어보세요.',
      },
    },
    {
      id: 'kr-reading',
      label: '평가원 5개년 기출 1등급(92점+)',
      description:
        '최근 5개년 수능·6·9월 모의평가 국어 전 영역을 실전 시간 내에 풀이하고 1등급 수준의 독해 구조화 능력을 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '최근 5개년 평가원 국어 기출 15회분 실전 80분 풀이 평균 92점 이상 달성 및 문단 구조도 정리',
      officialSource: '한국교육과정평가원 (수능/모평)',
      statsWeight: { theory: 20, problemSolving: 24, creativity: 10 },
      quiz: {
        question:
          '수능 독서(비문학) 지문에서 두 이론(A와 B)을 대조할 때, 출제자가 오답 선지를 만드는 가장 전형적인 패턴은?',
        options: [
          '지문에 없는 새로운 전문 용어를 각주로 추가한다',
          '이론 A의 속성·전제를 이론 B의 입장으로 교차 서술한다',
          '지문의 첫 문장을 그대로 복사해 선지로 낸다',
          '문단 번호를 역순으로 배열한다',
        ],
        correctIndex: 1,
        explanation:
          '평가원 비문학의 대표적인 함정은 비교·대조 대상 간의 주체·속성·인과관계를 교차(뒤바꿈)시켜 서술하는 방식입니다.',
      },
      aiGuide: {
        badPrompt: '이 경제 비문학 지문 3줄로 요약하고 정답 알려줘.',
        goodPrompt:
          '이 지문의 2문단과 3문단이 "원인-결과" 관계라고 정리했어. 내가 파악한 논리 구조에서 비약이 있거나, 출제자가 오답 함정을 팔 만한 문장이 어디인지 힌트만 줘.',
        tip: '요약을 AI에 맡기면 독해 근력이 퇴화합니다. 직접 문단별 핵심어를 뽑은 뒤 AI와 구조도를 대조하세요.',
      },
    },
    {
      id: 'kr-board',
      label: '학원 시범강의(시강) · 조교 10회+',
      description:
        '실제 학생 또는 채용 심사위원 앞에서 15~50분 단위 판서 시범강의(시강)와 질의응답을 수행한 현장 경력을 쌓습니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXPERIENCE',
      verificationCriteria:
        '학원 강사 채용 시범강의(시강) 또는 과외/멘토링 정규 수업 10회 이상 수행 및 녹화 피드백 완료',
      officialSource: 'NCS 교과교육 · 학원 현장 실무',
      statsWeight: { practice: 28, communication: 26, creativity: 10 },
      quiz: {
        question:
          '50분 정규 국어 수업에서 학생의 집중도와 이해도를 높이는 판서(칠판 구조화) 원칙으로 가장 적절한 것은?',
        options: [
          '교과서 본문 전체를 칠판에 빠짐없이 옮겨 적는다',
          '핵심 개념·인과·대조를 좌→우 위계로 도식화하고 색상 규칙을 일관되게 유지한다',
          '학생이 필기하지 못하도록 5분마다 칠판을 전부 지운다',
          '판서 없이 구두 설명만 50분 동안 진행한다',
        ],
        correctIndex: 1,
        explanation:
          '효과적인 판서는 "텍스트 복사"가 아니라 지문의 논리 위계와 대조 관계를 한눈에 보이게 구조화하는 시각적 지도 역할을 합니다.',
      },
      aiGuide: {
        badPrompt: '50분 국어 수업 대본 처음부터 끝까지 써줘.',
        goodPrompt:
          '고1 대상 15분 시범 강의 도입부를 녹음해서 텍스트로 옮겼어. 군더더기 말버릇과 설명이 길어지는 구간을 찾아주고, 학생 참여를 유도할 발문 타이밍 2곳을 제안해줘.',
        tip: '남이 써준 대본을 읽는 강의는 몰입감이 떨어집니다. 실제 말한 스크립트를 피드백받는 용도로 AI를 쓰세요.',
      },
    },
    {
      id: 'kr-exam',
      label: '수능형 자체 변형 문항 30제 제작',
      description:
        '기출 출제 원리를 적용해 복수정답 오류가 없는 5지선다 변형 문항과 정·오답 근거 해설지를 직접 집필합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '문학·독서 자체 변형 문항 30제 및 선지별 지문 근거 해설지 PDF 포트폴리오 완성',
      officialSource: 'NCS 학습교재개발 능력단위',
      statsWeight: { practice: 22, problemSolving: 22, creativity: 18 },
      quiz: {
        question:
          '객관식 5지선다 변형 문항을 출제할 때, 문항 타당도와 신뢰도를 확보하기 위해 반드시 검수해야 할 항목은?',
        options: [
          '모든 선지의 글자 수를 정확히 동일하게 맞추기',
          '정답 선지의 지문 근거 유일성과 오답 선지의 명확한 반증 근거 확인',
          '지문에 없는 배경지식을 알아야만 풀 수 있도록 꼬아내기',
          '5번 선지를 항상 정답으로 배치하기',
        ],
        correctIndex: 1,
        explanation:
          '출제 오류(복수정답·정답없음)를 막으려면 정답 근거가 지문 내에 명확히 존재하고, 나머지 4개 오답 선지도 반박 근거가 분명해야 합니다.',
      },
      aiGuide: {
        badPrompt: '수능 스타일 국어 객관식 문제 5개 만들어줘.',
        goodPrompt:
          '내가 만든 비문학 추론 문제의 3번 선지가 너무 쉽게 소거되는 것 같아. 지문의 "한계 조건"을 살짝 비틀어서 학생들이 헷갈릴 만한 오답 설계 방향 2가지만 조언해줘.',
        tip: 'AI가 바로 만든 문제는 복수정답 오류가 많습니다. 출제 의도와 정답 근거는 반드시 강사가 직접 설계해야 합니다.',
      },
    },
    {
      id: 'kr-ai-feedback',
      label: '루브릭 기반 학생 오답 첨삭 리포트 5건',
      description:
        '학생의 서술형·모의고사 오답 패턴을 채점 기준표(루브릭)로 분류하고, 개별 처방 리포트를 작성한 실무 산출물입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '실제 또는 모의 학생 답안 5건에 대한 오답 유형 분류표(독해/어휘/선지판단) 및 맞춤형 보완 과제 리포트 작성',
      officialSource: 'NCS 학습지도 및 평가관리',
      statsWeight: { practice: 16, communication: 18, aiLiteracy: 34, creativity: 14 },
      quiz: {
        question:
          '학생의 논술·서술형 답안을 평가할 때 채점 기준표(루브릭)를 사전에 설계하는 가장 큰 이유는?',
        options: [
          '채점 시간을 줄이기 위해 점수를 무작위로 부여하려고',
          '평가의 일관성·객관성을 확보하고 학생에게 구체적 개선 기준을 제시하기 위해',
          '학생의 필체 점수만 따로 매기기 위해',
          '모범 답안과 글자가 하나라도 다르면 감점하기 위해',
        ],
        correctIndex: 1,
        explanation:
          '루브릭은 평가자의 주관을 줄이고, 학생이 어느 항목(논지, 근거, 표현)에서 부족한지 명확히 피드백을 받을 수 있게 해줍니다.',
      },
      aiGuide: {
        badPrompt: '학생 논술 답안 첨삭해서 점수 매겨줘.',
        goodPrompt:
          '우리 반 학생이 "인과관계 추론" 유형에서 반복적으로 틀려. 내가 세운 3단계 교정 루브릭을 바탕으로, 학생 스스로 오류를 깨닫게 하는 유도 질문 템플릿을 같이 다듬어줘.',
        tip: 'AI는 채점 대체재가 아니라 피드백 증폭기입니다. 교육적 기준(루브릭)을 교사가 직접 쥐고 있어야 합니다.',
      },
    },

    // Tier 1: COMPOSITE
    {
      id: 'kr-mid-content',
      label: '교과 내용 전문성',
      description:
        '공신력 있는 국어 자격을 기반으로 문법 체계 또는 평가원 기출 1등급 독해력을 완성한 교과 전문가 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['kr-lit', 'kr-grammar'],
        ['kr-lit', 'kr-reading'],
      ],
    },
    {
      id: 'kr-mid-delivery',
      label: '실전 강의 & 평가 역량',
      description:
        '현장 시강 경력을 바탕으로 자체 변형 문항 집필 또는 루브릭 기반 맞춤형 첨삭 시스템을 운영하는 실무 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['kr-board', 'kr-exam'],
        ['kr-board', 'kr-ai-feedback'],
      ],
    },

    // Tier 2: Root (Job)
    {
      id: 'kr-job-master',
      label: '프로 국어강사',
      description:
        '검증된 교과 자격·기출 분석력과 현장 강의·평가 설계력을 모두 갖춘 AI 시대 국어 교육 전문가입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['kr-mid-content', 'kr-mid-delivery']],
      requiredMinStats: {
        theory: 75,
        practice: 70,
        problemSolving: 65,
        creativity: 60,
        communication: 80,
        aiLiteracy: 55,
      },
    },
  ],
  edges: [
    { source: 'kr-lit', target: 'kr-mid-content' },
    { source: 'kr-grammar', target: 'kr-mid-content' },
    { source: 'kr-reading', target: 'kr-mid-content' },
    { source: 'kr-board', target: 'kr-mid-delivery' },
    { source: 'kr-exam', target: 'kr-mid-delivery' },
    { source: 'kr-ai-feedback', target: 'kr-mid-delivery' },
    { source: 'kr-mid-content', target: 'kr-job-master' },
    { source: 'kr-mid-delivery', target: 'kr-job-master' },
  ],
};

export const WEB_DEV_TREE: CareerTree = {
  id: 'web-developer',
  mode: 'FIXED',
  title: '웹 개발자 테크트리',
  nodes: [
    // Tier 0: LEAF
    {
      id: 'html',
      label: 'W3C 시맨틱 마크업 · 웹 접근성 구현',
      description:
        'HTML5 시맨틱 태그와 KWCAG/WCAG 2.1 웹 접근성 기준을 준수해 스크린 리더와 검색엔진이 이해하는 문서를 작성합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'W3C Markup Validator 오류 0건 및 Chrome Lighthouse Accessibility 95점 이상 웹 페이지 배포',
      officialSource: 'W3C HTML Standard / KWCAG 2.1',
      statsWeight: { theory: 18, practice: 16, communication: 10 },
      quiz: {
        question:
          '웹 접근성과 시맨틱 마크업 관점에서 클릭 시 페이지 이동이 아닌 "모달 열기" 동작을 수행할 때 가장 적절한 HTML 태그는?',
        options: [
          '<div onclick="...">',
          '<button type="button">',
          '<a href="#">',
          '<span role="text">',
        ],
        correctIndex: 1,
        explanation:
          '페이지 내 동작(액션)에는 키보드 포커스·Enter/Space 실행·스크린 리더 역할이 기본 내장된 <button type="button">을 사용해야 합니다.',
      },
      aiGuide: {
        badPrompt: '로그인 페이지 HTML 코드 전체 짜줘.',
        goodPrompt:
          '내가 작성한 로그인 폼 HTML에서 스크린 리더 사용자가 에러 메시지를 인식하기 어려운 부분이 있는지, 시맨틱 태그와 ARIA 속성 관점에서 개선 포인트만 알려줘.',
        tip: 'div 남발을 AI가 그대로 복제하는 경우가 많습니다. 문서 구조를 직접 설계하고 접근성 검수를 요청하세요.',
      },
    },
    {
      id: 'css',
      label: '반응형 레이아웃 · Lighthouse 90+',
      description:
        'Flexbox/Grid 반응형 설계와 브라우저 렌더링 파이프라인(Reflow/Repaint)을 고려해 고성능 UI를 구현합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '모바일(375px)~데스크톱(1440px) 반응형 UI 구현 및 Lighthouse Performance 90점 이상 달성',
      officialSource: 'MDN Web Docs / Chrome Lighthouse',
      statsWeight: { practice: 20, creativity: 20, problemSolving: 12 },
      quiz: {
        question:
          '브라우저 렌더링 성능 최적화 시 애니메이션에 top/left 대신 transform: translate()를 권장하는 핵심 이유는?',
        options: [
          'transform은 CSS 파일 크기를 절반으로 줄여주기 때문에',
          'Layout(Reflow) 단계를 건너뛰고 Composite 단계에서 GPU 가속으로 처리되기 때문에',
          'top/left 속성은 최신 브라우저에서 삭제되었기 때문에',
          'transform은 HTML 태그 없이도 동작하기 때문에',
        ],
        correctIndex: 1,
        explanation:
          'top/left 변경은 매 프레임 Layout(Reflow)과 Paint를 유발하지만, transform은 합성(Composite) 레이어에서 처리되어 훨씬 부드럽습니다.',
      },
      aiGuide: {
        badPrompt: '카드 3개 가로 정렬하는 CSS 코드 줘.',
        goodPrompt:
          'Flexbox로 카드 레이아웃을 짰는데 모바일 폭에서 오른쪽 여백이 넘쳐(overflow). 원인이 될 만한 CSS 속성 후보 3가지와 DevTools에서 확인하는 방법을 알려줘.',
        tip: 'CSS 코드를 복붙하면 레이아웃이 깨졌을 때 고치지 못합니다. 깨진 원인을 진단하는 질문을 하세요.',
      },
    },
    {
      id: 'js',
      label: 'JS(ES6+) 비동기 · 코딩테스트 50제',
      description:
        '실행 컨텍스트, 클로저, 이벤트 루프, Promise/async-await 원리를 이해하고 알고리즘 문제 50제를 자력으로 해결합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '프로그래머스 Lv.1~2 JavaScript 알고리즘 50문제 이상 자력 풀이 및 이벤트 루프 동작 설명 가능',
      officialSource: 'ECMA-262 / 프로그래머스 코딩테스트',
      statsWeight: { theory: 24, problemSolving: 24, practice: 14 },
      quiz: {
        question:
          'JavaScript에서 setTimeout(fn, 0)과 Promise.resolve().then(fn2)가 동시에 예약되었을 때 먼저 실행되는 것은?',
        options: [
          'setTimeout의 fn (타이머가 0ms이므로 즉시 실행)',
          'Promise.then의 fn2 (마이크로태스크 큐가 매크로태스크 큐보다 우선 실행)',
          '브라우저마다 무작위로 실행 순서가 달라진다',
          '둘 다 실행되지 않고 데드락이 발생한다',
        ],
        correctIndex: 1,
        explanation:
          '이벤트 루프는 콜 스택이 비면 매크로태스크(setTimeout)보다 마이크로태스크 큐(Promise.then)를 항상 먼저 비웁니다.',
      },
      aiGuide: {
        badPrompt: '배열 중복 제거하는 자바스크립트 함수 짜줘.',
        goodPrompt:
          '내가 작성한 비동기 fetch 코드에서 console.log 출력 순서가 예상과 달라. 이벤트 루프의 마이크로태스크 큐 관점에서 실행 순서를 한 줄씩 추적할 수 있게 힌트를 줘.',
        tip: '문법 검색은 빠르지만 실행 원리를 모르면 디버깅 지옥에 빠집니다. 코드 실행 순서를 스스로 예측하고 검증하세요.',
      },
    },
    {
      id: 'react',
      label: 'React + TypeScript SPA 배포 프로젝트',
      description:
        '컴포넌트 분리, 단방향 데이터 흐름, 전역 상태 관리와 타입 안전성을 적용한 실제 웹 앱을 프로덕션 배포합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'React + TypeScript 기반 SPA 프로젝트 1건 이상 Vercel/Netlify/Cloudflare 실배포 및 GitHub 공개',
      officialSource: 'React Official Docs / TypeScript',
      statsWeight: { practice: 26, problemSolving: 18, creativity: 18 },
      quiz: {
        question:
          'React에서 리스트를 렌더링할 때 배열의 index를 key로 사용하면 안 되는(주의해야 하는) 대표적 상황은?',
        options: [
          '리스트 길이가 3개 이하일 때',
          '리스트 항목의 순서가 바뀌거나 중간에 추가·삭제될 때',
          '리스트 항목이 모두 문자열일 때',
          'TypeScript를 함께 사용할 때',
        ],
        correctIndex: 1,
        explanation:
          '항목 순서 변경·삽입·삭제 시 index가 밀리면서 React가 기존 컴포넌트의 state를 잘못된 항목에 재사용하는 버그가 발생합니다.',
      },
      aiGuide: {
        badPrompt: '리액트 장바구니 기능 완성 코드 만들어줘.',
        goodPrompt:
          'useEffect 안에서 상태를 업데이트했더니 무한 렌더링이 발생해. 코드 수정본을 바로 주지 말고, 의존성 배열과 렌더링 사이클 관점에서 왜 루프가 도는지 설명해줘.',
        tip: 'AI가 짜준 React 코드는 불필요한 useEffect가 많습니다. 상태의 소유권(Single Source of Truth)을 직접 설계하세요.',
      },
    },
    {
      id: 'git',
      label: 'Git Flow 팀 협업 · PR 코드리뷰 10회+',
      description:
        '브랜치 전략, 충돌(Conflict) 해결, 컨벤션 커밋, Pull Request 기반 코드 리뷰를 수행한 팀 협업 경험입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXPERIENCE',
      verificationCriteria:
        '2인 이상 팀 프로젝트에서 feature 브랜치 기반 PR 생성 및 상호 코드 리뷰 10건 이상 수행',
      officialSource: 'NCS 응용SW엔지니어링 · GitHub Flow',
      statsWeight: { practice: 14, communication: 28, problemSolving: 14 },
      quiz: {
        question:
          '이미 원격 저장소(origin)에 푸시되어 팀원들이 함께 작업 중인 공용 브랜치에서 안전하게 특정 커밋을 되돌리는 명령어는?',
        options: [
          'git reset --hard + git push --force',
          'git revert <commit-hash>',
          'git branch -D main',
          'git clean -fdx',
        ],
        correctIndex: 1,
        explanation:
          '공용 브랜치의 히스토리를 강제 덮어쓰면 팀원 저장소가 꼬입니다. git revert는 취소 내용을 담은 새 커밋을 안전하게 추가합니다.',
      },
      aiGuide: {
        badPrompt: '깃 충돌 났는데 해결 명령어 알려줘.',
        goodPrompt:
          'feature 브랜치를 main에 rebase 하다가 충돌이 났어. merge와 rebase의 히스토리 차이를 비교해주고, 팀 협업 시 안전하게 복구할 체크리스트를 알려줘.',
        tip: 'Git 명령어를 이해 없이 복붙하면 팀 코드를 날릴 수 있습니다. 커밋 그래프가 어떻게 변하는지 먼저 확인하세요.',
      },
    },
    {
      id: 'api',
      label: '정보처리기사 / REST API 연동 구현',
      description:
        'CS·소프트웨어 공학 기초를 검증하는 정보처리기사(또는 SQLD) 자격과 HTTP/REST API 인증·에러 처리 실무를 갖춥니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '정보처리기사(또는 SQLD) 국가기술자격 취득 및 실제 REST API CRUD + 인증 토큰 연동 구현',
      officialSource: '한국산업인력공단 (Q-Net) / RFC 9110',
      statsWeight: { theory: 22, practice: 18, problemSolving: 20 },
      quiz: {
        question:
          'REST API 통신 중 클라이언트가 인증 토큰 없이 보호된 리소스에 접근했을 때와, 로그인은 했으나 관리자 권한이 없을 때의 올바른 HTTP 상태 코드 쌍은?',
        options: [
          '404 Not Found / 500 Internal Server Error',
          '401 Unauthorized / 403 Forbidden',
          '200 OK / 201 Created',
          '301 Moved Permanently / 400 Bad Request',
        ],
        correctIndex: 1,
        explanation:
          '401(Unauthorized)은 미인증(로그인 필요), 403(Forbidden)은 인증은 되었으나 해당 리소스에 대한 접근 권한이 없음을 의미합니다.',
      },
      aiGuide: {
        badPrompt: 'CORS 에러 해결하는 코드 복붙하게 줘.',
        goodPrompt:
          '브라우저에서 Preflight(OPTIONS) 요청이 403으로 실패했어. 브라우저 보안 정책(SOP) 관점에서 서버와 클라이언트 중 어디서 어떤 헤더를 확인해야 하는지 알려줘.',
        tip: '에러 메시지만 던지고 해결 코드를 복붙하지 마세요. 네트워크 탭의 요청/응답 헤더를 읽는 습관이 핵심입니다.',
      },
    },
    {
      id: 'ai-debug',
      label: '자동화 테스트(Vitest) · OWASP 보안 점검',
      description:
        '핵심 비즈니스 로직의 단위 테스트를 작성하고, AI가 생성한 코드의 XSS·인젝션·엣지케이스 결함을 직접 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'Vitest/Jest 기반 핵심 로직 단위 테스트 작성(통과 100%) 및 OWASP Top 10 체크리스트 자체 점검 리포트 보유',
      officialSource: 'OWASP Top 10 / Vitest Testing',
      statsWeight: { aiLiteracy: 38, problemSolving: 18, communication: 16, creativity: 14 },
      quiz: {
        question:
          '웹 프론트엔드에서 사용자 입력 문자열을 dangerouslySetInnerHTML 등으로 그대로 DOM에 삽입할 때 발생할 수 있는 대표적 보안 취약점은?',
        options: [
          'DNS Spoofing',
          'XSS (Cross-Site Scripting)',
          'ARP Poisoning',
          'Buffer Overflow',
        ],
        correctIndex: 1,
        explanation:
          '검증·이스케이프되지 않은 HTML/스크립트를 DOM에 주입하면 공격자의 악성 JS가 사용자 브라우저에서 실행되는 XSS 취약점이 발생합니다.',
      },
      aiGuide: {
        badPrompt: '이 코드 버그 고쳐줘.',
        goodPrompt:
          '내가 작성한 결제 금액 계산 함수야. 경계값(0원, 음수, 부동소수점 오차) 관점에서 이 함수가 깨질 수 있는 실패 테스트 케이스 5가지만 작성해줘.',
        tip: 'AI에게 구현을 맡기기보다 "실패할 반례(Edge Case)"를 찾게 하면 실력과 코드 품질이 동시에 올라갑니다.',
      },
    },

    // Tier 1: COMPOSITE
    {
      id: 'web-mid-ui',
      label: '프론트엔드 UI 아키텍처',
      description:
        '시맨틱 HTML+React SPA 배포 또는 HTML+CSS+JS 기본기 3종을 검증해 인터랙티브 웹 UI를 구현할 수 있습니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['html', 'react'],
        ['html', 'css', 'js'],
      ],
    },
    {
      id: 'web-mid-collab',
      label: '실무 연동 & 품질 검증',
      description:
        'REST API·자격 기초를 기반으로 Git 팀 협업 또는 자동화 테스트·보안 검증 역량을 갖춘 실전 개발 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['git', 'api'],
        ['api', 'ai-debug'],
      ],
    },

    // Tier 2: Root (Job)
    {
      id: 'web-job-junior',
      label: '주니어 웹 개발자',
      description:
        '검증된 웹 기본기, 배포 포트폴리오, 팀 협업과 테스트·보안 검증 능력을 결합해 실제 프로덕트를 구축하는 개발자입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['web-mid-ui', 'web-mid-collab']],
      requiredMinStats: {
        theory: 70,
        practice: 80,
        problemSolving: 75,
        creativity: 60,
        communication: 65,
        aiLiteracy: 65,
      },
    },
  ],
  edges: [
    { source: 'html', target: 'web-mid-ui' },
    { source: 'css', target: 'web-mid-ui' },
    { source: 'js', target: 'web-mid-ui' },
    { source: 'react', target: 'web-mid-ui' },
    { source: 'git', target: 'web-mid-collab' },
    { source: 'api', target: 'web-mid-collab' },
    { source: 'ai-debug', target: 'web-mid-collab' },
    { source: 'web-mid-ui', target: 'web-job-junior' },
    { source: 'web-mid-collab', target: 'web-job-junior' },
  ],
};

export const DEV_EXPLORE_TREE: CareerTree = {
  id: 'dev-explore',
  mode: 'OPEN',
  title: 'IT / 개발 진로 탐색 (OPEN 모드)',
  nodes: [
    // Tier 0: LEAF
    {
      id: 'exp-web',
      label: 'HTML/CSS/JS 반응형 웹 프로젝트 배포',
      description:
        '브라우저 DOM 조작과 이벤트 처리, 반응형 레이아웃을 적용한 웹 서비스를 직접 구현해 배포합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'HTML/CSS/JS 기반 인터랙티브 웹 프로젝트 1건 이상 GitHub Pages 또는 Vercel 배포 완료',
      officialSource: 'MDN Web Docs / GitHub',
      statsWeight: { practice: 22, creativity: 20, theory: 14 },
      quiz: {
        question:
          '브라우저에서 사용자가 버튼을 클릭했을 때 이벤트가 하위 요소에서 상위 요소로 전파되는 현상은?',
        options: [
          '이벤트 버블링 (Event Bubbling)',
          '호이스팅 (Hoisting)',
          '가비지 컬렉션 (Garbage Collection)',
          '트리 쉐이킹 (Tree Shaking)',
        ],
        correctIndex: 0,
        explanation:
          '이벤트가 발생한 타깃 요소에서 부모·조상 요소로 거슬러 올라가는 전파 방식을 이벤트 버블링이라고 합니다.',
      },
      aiGuide: {
        badPrompt: '포트폴리오 웹사이트 코드 다 짜줘.',
        goodPrompt:
          '내 포트폴리오 헤더를 반응형으로 만들려는데, 시맨틱 구조와 CSS Grid 설계 초안을 봐주고 유지보수가 어려운 부분을 지적해줘.',
        tip: '작은 UI 컴포넌트 하나라도 직접 처음부터 만들어봐야 브라우저 동작이 보입니다.',
      },
    },
    {
      id: 'exp-python',
      label: 'Python 자동화 · 데이터 처리 스크립트 3종',
      description:
        'Python 표준 라이브러리와 패키지 생태계를 활용해 파일·CSV·API 데이터를 처리하는 자동화 코드를 구현합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'Python 기반 CSV 정제, 웹/API 수집, 자동화 스크립트 3종 GitHub 저장소 구현 및 문서화',
      officialSource: 'Python Software Foundation (PSF)',
      statsWeight: { theory: 18, practice: 20, problemSolving: 18 },
      quiz: {
        question:
          'Python에서 수백 MB의 대용량 로그 파일을 한 줄씩 읽을 때 메모리 사용량을 최소화하는 가장 올바른 방식은?',
        options: [
          'f.readlines()로 전체를 리스트에 한 번에 로드한다',
          '파일 객체를 직접 순회(for line in f)하거나 제너레이터(yield)를 사용한다',
          '파일 내용을 하나의 거대한 문자열 변수에 복사한다',
          '모든 줄을 전역 딕셔너리에 캐싱한다',
        ],
        correctIndex: 1,
        explanation:
          '파일 이터레이터나 제너레이터는 한 번에 한 줄씩만 메모리에 올리므로(지연 평가) 대용량 파일에서도 메모리 폭발을 방지합니다.',
      },
      aiGuide: {
        badPrompt: 'CSV 파일 읽어서 평균 구하는 파이썬 코드 짜줘.',
        goodPrompt:
          '내가 짠 CSV 파싱 함수가 대용량 파일에서 메모리를 너무 많이 써. 제너레이터(yield) 개념을 적용하려면 어떤 관점으로 리팩토링해야 할지 단계별 질문으로 유도해줘.',
        tip: '파이썬은 AI가 가장 잘 짜주는 언어이기에 더욱 직접 손으로 디버깅해보는 훈련이 중요합니다.',
      },
    },
    {
      id: 'exp-sql',
      label: 'SQLD (SQL 개발자) 국가공인 자격',
      description:
        '데이터 모델링, 정규화, JOIN·서브쿼리·윈도우 함수 등 관계형 데이터베이스 핵심 실무 능력을 국가공인 자격으로 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국데이터산업진흥원(Kdata) 주관 SQLD 국가공인 자격증 취득 (총점 60점+, 과목별 40% 이상)',
      officialSource: '한국데이터산업진흥원 (Kdata)',
      statsWeight: { theory: 22, problemSolving: 22, practice: 16 },
      quiz: {
        question:
          'SQL에서 GROUP BY로 그룹화된 집계 결과(예: 부서별 평균 급여 500만 원 이상)에 조건을 걸 때 사용하는 절은?',
        options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
        correctIndex: 1,
        explanation:
          'WHERE는 그룹화 이전의 개별 행을 필터링하고, HAVING은 GROUP BY 이후의 집계 함수 결과에 조건을 적용합니다.',
      },
      aiGuide: {
        badPrompt: '월별 매출 상위 5개 상품 뽑는 SQL 짜줘.',
        goodPrompt:
          '주문 테이블과 상품 테이블을 LEFT JOIN 했는데 행 수가 예상보다 뻥튀기됐어. 카디널리티(1:N 관계) 관점에서 왜 중복이 생겼는지 원리를 설명해줘.',
        tip: 'AI가 짠 쿼리가 문법은 맞아도 비즈니스 숫자가 틀리는 경우가 많습니다. JOIN 결과 행 수를 항상 검증하세요.',
      },
    },
    {
      id: 'exp-algo',
      label: '자료구조 · 알고리즘 코딩테스트 50제',
      description:
        '해시맵, 스택/큐, 트리, BFS/DFS의 시간복잡도를 분석하고 코딩테스트 실전 문제를 해결합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '백준 실버~골드 또는 프로그래머스 Lv.2 알고리즘 50문제 이상 자력 통과 기록 보유',
      officialSource: 'NCS SW아키텍처 / 프로그래머스',
      statsWeight: { theory: 24, problemSolving: 30 },
      quiz: {
        question:
          '정렬되지 않은 배열(길이 N)에서 특정 값의 존재 여부를 반복 조회할 때, 선형 탐색 O(N)을 평균 O(1)로 단축하는 자료구조는?',
        options: ['연결 리스트 (Linked List)', '해시 테이블 (Hash Map / Set)', '스택 (Stack)', '큐 (Queue)'],
        correctIndex: 1,
        explanation:
          '해시 테이블(HashMap/Set)은 해시 함수를 통해 키를 인덱스로 직접 매핑하므로 평균 O(1) 시간에 탐색할 수 있습니다.',
      },
      aiGuide: {
        badPrompt: '이 백준 문제 정답 코드 알려줘.',
        goodPrompt:
          '이 문제를 이중 반복문 O(N^2)으로 풀었는데 시간 초과가 나. 정답 코드는 숨기고, 해시맵이나 투 포인터 중 어떤 자료구조로 접근하면 좋을지 힌트 1줄만 줘.',
        tip: '정답 코드를 바로 보면 사고력이 전혀 늘지 않습니다. 1단계 힌트만 요청하는 습관을 들이세요.',
      },
    },
    {
      id: 'exp-stats',
      label: 'ADsP (데이터분석 준전문가) 국가공인 자격',
      description:
        '데이터 이해, 분석 기획, 통계 기초(분포·가설검정·회귀)를 국가공인 자격으로 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국데이터산업진흥원(Kdata) 주관 ADsP 국가공인 자격증 취득 (총점 60점+, 과목별 40% 이상)',
      officialSource: '한국데이터산업진흥원 (Kdata)',
      statsWeight: { theory: 22, problemSolving: 18, communication: 16 },
      quiz: {
        question:
          '소수의 극단적인 고소득자(이상치, Outlier)가 포함된 소득 데이터에서 전체 집단의 대표값을 왜곡 없이 보기에 가장 적합한 지표는?',
        options: ['산술평균 (Mean)', '중앙값 (Median)', '최댓값 (Max)', '범위 (Range)'],
        correctIndex: 1,
        explanation:
          '산술평균은 극단적인 이상치에 크게 흔들리지만, 중앙값은 크기순 배열의 가운데 값이므로 이상치에 강건(Robust)합니다.',
      },
      aiGuide: {
        badPrompt: '이 데이터 분석해서 보고서 써줘.',
        goodPrompt:
          '이탈률 데이터에서 평균값만 보고 결론을 내렸는데, 이상치(Outlier) 때문에 해석이 왜곡될 가능성이 있는지 확인하려면 어떤 시각화 지표를 추가로 봐야 할까?',
        tip: '데이터 분석의 본질은 "올바른 질문"입니다. AI에게 가설의 허점을 반박해달라고 요청하세요.',
      },
    },
    {
      id: 'exp-linux',
      label: '리눅스마스터 2급 / 클라우드 서버 배포',
      description:
        '리눅스 OS 명령어, 프로세스/포트 관리, 방화벽과 클라우드(AWS/GCP) 환경에서 서버를 안정적으로 배포·운영합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        'KAIT 리눅스마스터 2급 자격 취득 또는 AWS/GCP 인스턴스에 HTTPS 웹 서버 1회 이상 직접 배포',
      officialSource: '한국정보통신진흥협회 (KAIT) / AWS',
      statsWeight: { practice: 22, problemSolving: 16, theory: 14 },
      quiz: {
        question:
          '리눅스 서버에서 특정 포트(예: 8080)를 현재 어떤 프로세스가 점유하고 있는지 확인할 때 사용하는 대표 명령어 조합은?',
        options: ['mkdir -p 8080', 'ss -tulpn (또는 lsof -i :8080)', 'chmod 777 8080', 'tar -xvf 8080'],
        correctIndex: 1,
        explanation:
          'ss -tulpn 또는 lsof -i :포트번호 명령어로 열려 있는 소켓과 해당 포트를 점유 중인 프로세스(PID)를 확인할 수 있습니다.',
      },
      aiGuide: {
        badPrompt: '도커 파일이랑 배포 스크립트 만들어줘.',
        goodPrompt:
          '서버 배포 후 502 Bad Gateway가 떴어. Nginx와 백엔드 앱 프로세스 사이에서 로그를 추적하는 진단 순서를 체크리스트로 알려줘.',
        tip: '인프라 설정을 모른 채 복붙하면 장애 시 복구가 불가능합니다. 로그 읽는 순서부터 익히세요.',
      },
    },
    {
      id: 'exp-ai-api',
      label: 'LLM Structured Output · 검증 파이프라인 구현',
      description:
        'LLM API의 JSON 스키마 강제 출력, 근거 검색(Grounding), 코드 기반 출력 검증기(Validator)를 갖춘 AI 앱을 구현합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'LLM API 연동 + 스키마 유효성 검증(Validator) 및 오류 재시도 파이프라인이 적용된 프로젝트 1건 배포',
      officialSource: 'AI 엔지니어링 실무 · OWASP LLM Top 10',
      statsWeight: { aiLiteracy: 38, creativity: 22, communication: 16, practice: 14 },
      quiz: {
        question:
          'LLM이 생성한 JSON 응답을 서비스에 바로 반영하기 전에 코드 기반 Validator(검증기)를 반드시 거치는 이유는?',
        options: [
          'JSON 파일 용량을 늘리기 위해',
          'LLM의 환각(없는 키/잘못된 참조)이나 스키마 이탈로 인한 런타임 장애를 차단하기 위해',
          'API 호출 비용을 무료로 바꾸기 위해',
          '사용자의 브라우저를 강제 새로고침하기 위해',
        ],
        correctIndex: 1,
        explanation:
          'LLM은 확률적 생성 모델이므로 스키마 위반·존재하지 않는 ID 참조 등이 발생할 수 있어, 코드 레벨의 결정론적 검증이 필수입니다.',
      },
      aiGuide: {
        badPrompt: '챗봇 프롬프트 좋게 고쳐줘.',
        goodPrompt:
          'JSON 스키마로 응답을 받는 프롬프트를 짰는데 가끔 없는 키를 만들어내. 제약 조건을 명확히 하고 출력 검증 로직을 분리하는 설계 패턴을 비교해줘.',
        tip: 'AI를 쓰는 개발자를 넘어, AI의 출력을 통제하고 검증하는 엔지니어링 감각을 키우세요.',
      },
    },

    // Tier 1: COMPOSITE
    {
      id: 'exp-mid-ui',
      label: '인터랙티브 웹 구현',
      description:
        '배포된 웹 프로젝트에 알고리즘 사고력 또는 AI API 검증 파이프라인을 더해 동작하는 서비스를 만듭니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['exp-web', 'exp-algo'],
        ['exp-web', 'exp-ai-api'],
      ],
    },
    {
      id: 'exp-mid-server',
      label: '서버 & 데이터 모델링',
      description:
        'SQLD 데이터베이스 역량을 중심으로 Python 서버 처리 또는 리눅스·클라우드 운영 환경을 다룹니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['exp-python', 'exp-sql'],
        ['exp-sql', 'exp-linux'],
      ],
    },
    {
      id: 'exp-mid-data',
      label: '데이터 분석 파이프라인',
      description:
        'ADsP 통계 분석 자격과 Python 또는 SQLD를 결합해 데이터에서 근거 있는 결론을 뽑아냅니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['exp-python', 'exp-stats'],
        ['exp-sql', 'exp-stats'],
      ],
    },

    // Tier 2: Multiple Job Nodes (OPEN Mode!)
    {
      id: 'exp-job-fe',
      label: '프론트엔드 개발자',
      description:
        '사용자 경험과 화면 인터랙션을 책임지며 웹 서비스를 직관적으로 구현하는 직무입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['exp-mid-ui']],
      requiredMinStats: {
        theory: 60,
        practice: 75,
        problemSolving: 65,
        creativity: 75,
        communication: 70,
        aiLiteracy: 65,
      },
    },
    {
      id: 'exp-job-be',
      label: '백엔드 개발자',
      description:
        '안정적인 API 서버, 데이터베이스 아키텍처, 트래픽·인프라 운영을 설계하는 직무입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['exp-mid-server', 'exp-algo'],
        ['exp-mid-server', 'exp-linux'],
      ],
      requiredMinStats: {
        theory: 75,
        practice: 75,
        problemSolving: 80,
        creativity: 50,
        communication: 60,
        aiLiteracy: 60,
      },
    },
    {
      id: 'exp-job-da',
      label: '데이터 분석가',
      description:
        '비즈니스 지표를 정의하고 SQL·통계 분석을 통해 의사결정의 근거를 제시하는 직무입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['exp-mid-data', 'exp-sql']],
      requiredMinStats: {
        theory: 75,
        practice: 65,
        problemSolving: 75,
        creativity: 60,
        communication: 75,
        aiLiteracy: 65,
      },
    },
    {
      id: 'exp-job-ai',
      label: 'AI 서비스 빌더',
      description:
        '웹 또는 데이터 역량에 LLM 검증 파이프라인 설계력을 결합해 빠르게 AI 프로덕트를 기획·구현하는 직무입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['exp-mid-ui', 'exp-ai-api'],
        ['exp-mid-data', 'exp-ai-api'],
      ],
      requiredMinStats: {
        theory: 60,
        practice: 70,
        problemSolving: 70,
        creativity: 80,
        communication: 70,
        aiLiteracy: 85,
      },
    },
  ],
  edges: [
    { source: 'exp-web', target: 'exp-mid-ui' },
    { source: 'exp-algo', target: 'exp-mid-ui' },
    { source: 'exp-ai-api', target: 'exp-mid-ui' },
    { source: 'exp-python', target: 'exp-mid-server' },
    { source: 'exp-sql', target: 'exp-mid-server' },
    { source: 'exp-linux', target: 'exp-mid-server' },
    { source: 'exp-python', target: 'exp-mid-data' },
    { source: 'exp-sql', target: 'exp-mid-data' },
    { source: 'exp-stats', target: 'exp-mid-data' },
    { source: 'exp-mid-ui', target: 'exp-job-fe' },
    { source: 'exp-mid-server', target: 'exp-job-be' },
    { source: 'exp-algo', target: 'exp-job-be' },
    { source: 'exp-linux', target: 'exp-job-be' },
    { source: 'exp-mid-data', target: 'exp-job-da' },
    { source: 'exp-sql', target: 'exp-job-da' },
    { source: 'exp-mid-ui', target: 'exp-job-ai' },
    { source: 'exp-mid-data', target: 'exp-job-ai' },
    { source: 'exp-ai-api', target: 'exp-job-ai' },
  ],
};

export const KOREAN_CHEF_TREE: CareerTree = {
  id: 'korean-chef',
  mode: 'FIXED',
  title: '한식 요리사 테크트리',
  nodes: [
    {
      id: 'chef-knife',
      label: '한식조리기능사 국가기술자격 취득',
      description:
        '한국산업인력공단 주관 한식조리기능사 필기(위생·식품학·조리이론) 및 실기(31종 표준 조리) 시험에 최종 합격합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국산업인력공단(Q-Net) 한식조리기능사 국가기술자격증 취득 (필기·실기 각 60점 이상)',
      officialSource: '한국산업인력공단 (Q-Net)',
      statsWeight: { practice: 30, theory: 18, problemSolving: 12 },
      quiz: {
        question:
          '한식조리기능사 실기 시험에서 위생 감점 또는 실격 사유에 해당하는 행동은?',
        options: [
          '도마와 칼을 식재료(채소·육류) 교체 시마다 세척·소독한다',
          '생닭을 손질한 도마를 세척하지 않고 바로 숙채 나물을 썬다',
          '행주와 면보를 용도별로 구분하여 사용한다',
          '위생모 안으로 머리카락을 완전히 집어넣는다',
        ],
        correctIndex: 1,
        explanation:
          '생육류(특히 가금류)와 바로 섭취하는 채소류를 같은 도마에서 세척 없이 다루면 식중독을 유발하는 교차오염으로 중대 위생 감점 사유입니다.',
      },
      aiGuide: {
        badPrompt: '한식조리기능사 실기 31종 레시피 다 알려줘.',
        goodPrompt:
          '한식조리기능사 실기 품목 중 "탕평채"와 "오징어볶음"에서 수험생들이 가장 많이 감점당하는 규격(cm)과 제출 온도 체크리스트를 정리해줘.',
        tip: '실기는 감점 요인을 피하는 싸움입니다. 직접 조리 후 본인의 실수 포인트를 AI 체크리스트와 대조하세요.',
      },
    },
    {
      id: 'chef-sauce',
      label: '조리산업기사 / 한식 31종 규정시간 완주',
      description:
        '한식조리기능사 상위 자격인 조리산업기사 취득 또는 한식 31종 전 품목을 규정 시간 내 오차 없이 조리할 수 있는 숙련도를 증명합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한식조리산업기사 자격 취득 또는 한식 31종 실기 품목 규정시간(20~50분) 내 90% 이상 완주 기록',
      officialSource: '한국산업인력공단 (Q-Net) / NCS 한식조리',
      statsWeight: { theory: 22, practice: 22, creativity: 16 },
      quiz: {
        question:
          '한식 조리에서 육류 조림(예: 장조림·갈비찜)을 부드럽게 만들 때, 육류 속 결합조직(콜라겐)이 젤라틴으로 변성되도록 유도하는 올바른 열 제어법은?',
        options: [
          '처음부터 끝까지 최고 강불로 10분 만에 수분을 날린다',
          '초벌/겉면 익힘 후 약불에서 충분한 시간 동안 습열(끓이기·조리기)을 유지한다',
          '냉동 상태의 고기를 찬물에 5분만 담갔다가 바로 낸다',
          '소금을 조리 시작 전 5배 과량 투입한다',
        ],
        correctIndex: 1,
        explanation:
          '콜라겐은 약 70~85℃ 이상의 습열 환경에서 일정 시간 가열해야 부드러운 젤라틴으로 분해됩니다.',
      },
      aiGuide: {
        badPrompt: '갈비찜 황금 레시피 알려줘.',
        goodPrompt:
          '소갈비찜 고기가 겉은 짰는데 속은 질겨. 콜라겐 연화 온도와 삼투압(간장 투입 시점) 관점에서 조리 순서를 어떻게 바꿔야 할지 분석해줘.',
        tip: '황금 레시피 복붙은 재료 상태가 바뀌면 실패합니다. 맛과 식감이 무너졌을 때 원리적으로 복구하는 질문을 하세요.',
      },
    },
    {
      id: 'chef-heat',
      label: '한식 업장 전처리 · 메인 조리 실무 6개월+',
      description:
        '실제 한식당·호텔·단체급식 주방에서 피크타임 주문 처리, 재고 선입선출(FIFO), 화구 운영을 경험한 현장 경력입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXPERIENCE',
      verificationCriteria:
        '외식 업장·급식소·호텔 한식 주방 조리 실무 경력 6개월 이상 (경력증명서 또는 4대보험 가입 이력)',
      officialSource: 'NCS 한식조리 현장 실무 기준',
      statsWeight: { practice: 28, problemSolving: 22, communication: 14 },
      quiz: {
        question:
          '상업 주방의 식자재 재고 관리에서 가장 기본이 되는 FIFO(First-In, First-Out) 원칙의 의미는?',
        options: [
          '가장 비싼 식재료부터 먼저 사용한다',
          '먼저 입고된(유통기한이 임박한) 식재료부터 먼저 사용한다',
          '가장 마지막에 들어온 신선한 재료만 사용한다',
          '모든 식재료를 실온에 함께 보관한다',
        ],
        correctIndex: 1,
        explanation:
          '선입선출(FIFO)은 먼저 입고된 식재료를 우선 소진하여 폐기(로스)와 변질 사고를 예방하는 주방 운영의 핵심 원칙입니다.',
      },
      aiGuide: {
        badPrompt: '식당 주방 일 잘하는 법 알려줘.',
        goodPrompt:
          '점심 피크타임(12~1시)에 찌개류와 구이류 주문이 동시에 몰려 병목이 생겨. 사전 프렙(Mise en place) 단계에서 미리 계량·반조리해둘 항목을 분류하는 기준을 제안해줘.',
        tip: '현장 주방은 속도와 일관성이 생명입니다. 실제 피크타임 병목 상황을 구체적으로 입력해 개선안을 도출하세요.',
      },
    },
    {
      id: 'chef-hygiene',
      label: '식품위생교육 수료 · 보건증(위생사) 보유',
      description:
        '식품위생법상 필수 건강진단결과서(보건증)와 법정 식품위생교육을 이수하고 HACCP 기반 교차오염 방지 체계를 준수합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '유효기간 내 보건증(건강진단결과서) + 한국외식업중앙회 식품위생교육 수료증(또는 위생사 면허) 보유',
      officialSource: '식품의약품안전처 / 보건복지부 (HACCP)',
      statsWeight: { theory: 22, problemSolving: 18, communication: 16 },
      quiz: {
        question:
          'HACCP 기준에서 식중독균이 가장 빠르게 증식하여 식품 보관을 피해야 하는 "위험 온도대(Danger Zone)"는?',
        options: ['0℃ ~ 4℃', '5℃ ~ 60℃', '75℃ ~ 100℃', '-18℃ 이하'],
        correctIndex: 1,
        explanation:
          '5℃~60℃ 구간은 식중독균 증식이 매우 활발한 위험 온도대이므로, 냉장 식품은 5℃ 이하, 온장 식품은 60℃ 이상으로 유지해야 합니다.',
      },
      aiGuide: {
        badPrompt: '식당 위생 수칙 정리해줘.',
        goodPrompt:
          '15평 소형 한식당에서 점심 피크타임에 생고기 손질과 반찬 세팅이 겹쳐. HACCP 교차오염 방지 기준에 맞춰 작업 구역과 도마 색상 분리안을 점검해줘.',
        tip: '위생 법규는 암기보다 내 주방 동선에 적용하는 것이 핵심입니다.',
      },
    },
    {
      id: 'chef-ai-menu',
      label: '원가율 30% 이하 표준 레시피북(BOM) 10종',
      description:
        '식재료 계량(g), 수율(폐기율 반영), 1인분 식재료 원가율(30% 이하)을 정확히 계산한 표준 레시피북(BOM)을 구축합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '식재료 수율·단가·원가율(30% 이하)과 조리 공정표가 포함된 표준 레시피북(BOM) 10종 문서화 완료',
      officialSource: 'NCS 외식경영관리 (메뉴 원가관리)',
      statsWeight: { aiLiteracy: 30, creativity: 24, problemSolving: 18, communication: 14 },
      quiz: {
        question:
          '판매가 12,000원인 한식 메뉴의 목표 식재료 원가율을 30% 이하로 유지하려면, 1인분 식재료 원가 상한선은 얼마인가요?',
        options: ['2,400원', '3,600원', '4,800원', '6,000원'],
        correctIndex: 1,
        explanation:
          '12,000원 × 0.30 = 3,600원입니다. 외식업에서는 식재료 수율(손질 후 남는 무게 비율)까지 반영해 실제 원가를 산정해야 합니다.',
      },
      aiGuide: {
        badPrompt: '요즘 유행하는 한식 신메뉴 추천해줘.',
        goodPrompt:
          '우리 매장 주력 메뉴가 된장찌개고 주 고객층이 2030 직장인이야. 기존 식재료(두부, 차돌, 애호박)를 재활용해 로스율을 줄이면서 원가율 28% 이하로 맞출 사이드 메뉴 BOM 초안을 검토해줘.',
        tip: 'AI에게 유행 메뉴만 묻지 말고, 내 주방의 식재료 단가·로스율 데이터를 넣어 원가 시뮬레이션 보조 도구로 쓰세요.',
      },
    },

    // Tier 1
    {
      id: 'chef-mid-basic',
      label: '한식 조리 전문 자격 & 숙련',
      description:
        '한식조리기능사 자격을 기반으로 조리산업기사 수준의 숙련도 또는 현장 주방 실무 경력을 갖춘 전문 조리 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['chef-knife', 'chef-sauce'],
        ['chef-knife', 'chef-heat'],
      ],
    },
    {
      id: 'chef-mid-kitchen',
      label: '프로 주방 위생 & 원가 운영',
      description:
        '법정 위생 자격과 원가율 30% 이하 표준 레시피북(BOM) 설계를 결합해 지속 가능한 한식 매장을 운영할 수 있습니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['chef-hygiene', 'chef-ai-menu']],
    },

    // Tier 2
    {
      id: 'chef-job-master',
      label: '프로 한식 요리사',
      description:
        '국가기술자격·현장 실무 경력과 HACCP 위생·원가 관리 능력을 겸비한 전문 한식 셰프입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['chef-mid-basic', 'chef-mid-kitchen']],
      requiredMinStats: {
        theory: 65,
        practice: 85,
        problemSolving: 70,
        creativity: 70,
        communication: 60,
        aiLiteracy: 50,
      },
    },
  ],
  edges: [
    { source: 'chef-knife', target: 'chef-mid-basic' },
    { source: 'chef-sauce', target: 'chef-mid-basic' },
    { source: 'chef-heat', target: 'chef-mid-basic' },
    { source: 'chef-hygiene', target: 'chef-mid-kitchen' },
    { source: 'chef-ai-menu', target: 'chef-mid-kitchen' },
    { source: 'chef-mid-basic', target: 'chef-job-master' },
    { source: 'chef-mid-kitchen', target: 'chef-job-master' },
  ],
};

export const CIVIL_SERVANT_TREE: CareerTree = {
  id: 'civil-servant',
  mode: 'FIXED',
  title: '9급 일반행정 공무원 테크트리',
  nodes: [
    {
      id: 'gov-korean-eng',
      label: '국가직 9급 공통과목 기출 85점+',
      description:
        '인사혁신처 출제 기조(추론형 국어·실용 영어·한국사) 최근 5개년 기출을 제한 시간 내 85점 이상으로 돌파합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '최근 5개년 국가직/지방직 9급 국어·영어·한국사 기출 실전 모의고사 평균 85점 이상 달성',
      officialSource: '인사혁신처 사이버국가고시센터',
      statsWeight: { theory: 22, problemSolving: 22, practice: 14 },
      quiz: {
        question:
          '2025년 이후 개편된 국가직 9급 국어·영어 출제 기조의 핵심 변화 방향은?',
        options: [
          '고전 문법 단순 암기 문항 비중을 90%로 확대',
          '단순 암기 축소 및 현장 직무 중심의 추론형 독해·실용 영어 강화',
          '영어 과목을 전면 폐지하고 한자 필기시험으로 대체',
          '주관식 논술 100%로 전면 전환',
        ],
        correctIndex: 1,
        explanation:
          '인사혁신처 출제 기조 전환에 따라 단순 지식 암기보다 공직 실무에 필요한 논리적 추론 독해와 실용 영어 비중이 크게 높아졌습니다.',
      },
      aiGuide: {
        badPrompt: '공무원 영어 빈출 단어 100개 정리해줘.',
        goodPrompt:
          '내가 자꾸 틀리는 공무원 영어 빈칸 추론 기출 문제야. 정답을 바로 알려주지 말고, 문맥상 논리적 단서가 되는 연결어와 핵심 키워드만 짚어줘.',
        tip: '단순 암기장 생성보다 내가 틀린 추론 과정을 교정하는 데 AI를 활용하세요.',
      },
    },
    {
      id: 'gov-law',
      label: '행정법총론 기출 90점+ · 대법원 판례 정리',
      description:
        '행정행위의 효력, 취소소송 요건, 행정절차법 등 핵심 법리와 최신 대법원 판례를 체계적으로 정리합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '국가직/지방직 9급 행정법총론 최근 5개년 기출 90점 이상 달성 및 처분성 핵심 판례 노트 완성',
      officialSource: '인사혁신처 / 법제처 국가법령정보센터',
      statsWeight: { theory: 28, problemSolving: 22 },
      quiz: {
        question:
          '행정소송법상 취소소송의 대상이 되는 "처분"에 해당하기 위해 원칙적으로 요구되는 핵심 요건은?',
        options: [
          '행정청 내부에서만 주고받은 비공개 의견 교환',
          '행정청이 행하는 구체적 사실에 관한 법집행으로서의 공권력 행사로 국민의 권리·의무에 직접 영향을 미치는 행위',
          '국회가 제정한 일반적·추상적 법률 그 자체',
          '행정청의 단순한 권고나 사실 안내(행정지도)',
        ],
        correctIndex: 1,
        explanation:
          '항고소송의 대상인 처분은 행정청의 공권력 행사로서 국민의 구체적인 권리·의무에 직접적 법적 변동을 초래해야 합니다.',
      },
      aiGuide: {
        badPrompt: '행정법 처분성 인정 판례 목록 뽑아줘.',
        goodPrompt:
          '행정지도와 거부처분의 처분성 판단 기준이 헷갈려. 두 개념을 구분하는 핵심 법리 2가지를 비교해주고, 내가 직접 풀 OX 퀴즈 3문제를 내줘.',
        tip: '법학 과목은 AI 환각(가짜 판례)이 치명적입니다. 반드시 법제처·기출 원문을 넣고 개념 비교 용도로만 쓰세요.',
      },
    },
    {
      id: 'gov-admin',
      label: '행정학개론 기출 85점+ · 정책·예산 체계',
      description:
        '조직론, 인사·재무행정, 정책 결정 모형과 최신 지방자치·디지털정부 제도를 기출 수준으로 숙달합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '국가직/지방직 9급 행정학개론 최근 5개년 기출 85점 이상 달성 및 주요 이론 비교표 정리',
      officialSource: '인사혁신처 사이버국가고시센터',
      statsWeight: { theory: 24, communication: 14, problemSolving: 14 },
      quiz: {
        question:
          '신공공관리론(NPM)과 비교했을 때, 뉴거버넌스(New Governance)가 상대적으로 더 강조하는 핵심 가치는?',
        options: [
          '시장 경쟁과 성과급 중심의 단독 민영화',
          '정부·시장·시민사회 간의 협력적 네트워크와 신뢰 기반 공동 문제 해결',
          '엄격한 상명하복 계층제와 문서주의 복귀',
          '시민 참여 배제 및 중앙집권 강화',
        ],
        correctIndex: 1,
        explanation:
          'NPM이 시장 원리·효율성·경쟁을 강조한다면, 뉴거버넌스는 다양한 이해관계자 간의 협력적 네트워크와 참여를 핵심으로 봅니다.',
      },
      aiGuide: {
        badPrompt: '신공공관리론(NPM) 특징 요약해줘.',
        goodPrompt:
          '신공공관리론과 뉴거버넌스의 차이를 내가 표로 정리해봤어. "정부의 역할"과 "시민의 위치" 관점에서 내가 잘못 이해한 부분이 있는지 검수해줘.',
        tip: '직접 비교표를 작성해본 뒤 AI에게 오류를 찾게 하면 기억 정착률이 배로 높아집니다.',
      },
    },
    {
      id: 'gov-interview',
      label: '컴퓨터활용능력 1급 / 한국사능력검정 1급',
      description:
        '공공 행정 실무의 문서·데이터 처리 능력과 공직 기초 소양을 공인 자격증으로 증명합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '대한상공회의소 컴퓨터활용능력 1급 또는 국사편찬위원회 한국사능력검정시험 1급(심화 80점+) 취득',
      officialSource: '대한상공회의소 / 국사편찬위원회',
      statsWeight: { practice: 22, theory: 18, problemSolving: 16 },
      quiz: {
        question:
          '공공 행정 데이터를 엑셀로 집계할 때, 여러 조건(예: 부서="복지과" AND 연도=2026)을 동시에 만족하는 예산 합계를 구하는 표준 함수는?',
        options: ['SUMIF', 'SUMIFS', 'COUNT', 'VLOOKUP'],
        correctIndex: 1,
        explanation:
          '단일 조건 합계는 SUMIF, 2개 이상의 다중 조건을 동시에 만족하는 합계는 SUMIFS 함수를 사용합니다.',
      },
      aiGuide: {
        badPrompt: '엑셀 SUMIFS랑 INDEX MATCH 공식 써줘.',
        goodPrompt:
          '예산 집행 내역 시트에서 부서별·분기별 합계를 SUMIFS로 구했는데 #VALUE! 오류가 떠. 범위 크기가 다를 때 발생하는 원인인지 점검하는 방법을 알려줘.',
        tip: '함수식을 복붙하기보다 오류 코드(#VALUE!, #N/A, #REF!)의 원인을 읽는 습관이 실무 능력을 가릅니다.',
      },
    },
    {
      id: 'gov-ai-work',
      label: '공직가치 모의면접 5회 · 정책보고서 3건',
      description:
        '인사혁신처 5대 면접 평정요소 기반 상황형 모의면접과 개인정보 비식별화 보안 수칙을 준수한 정책·민원 보고서를 작성합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '5분 발표·경험형·상황형 모의면접 5회 수행 및 비식별화 공공 정책/민원 회신 보고서 3건 작성',
      officialSource: '인사혁신처 공무원 면접 평정기준 / 개인정보보호법',
      statsWeight: { communication: 30, aiLiteracy: 30, creativity: 16, problemSolving: 14 },
      quiz: {
        question:
          '공공기관에서 생성형 AI를 업무 보조(문서 초안·요약)로 활용할 때 반드시 지켜야 할 보안 원칙으로 가장 올바른 것은?',
        options: [
          '민원인의 실명·주민등록번호·연락처를 그대로 입력해 정확한 회신문을 받는다',
          '개인정보와 비공개 내부 행정자료를 완전히 비식별화·제거한 뒤 구조 설계 용도로만 활용한다',
          'AI가 작성한 법령 근거를 확인 없이 그대로 결재 올린다',
          '공용 계정을 외부에 공유해 누구나 열람하게 한다',
        ],
        correctIndex: 1,
        explanation:
          '공공 분야 생성형 AI 활용 가이드라인상 개인정보·비공개 문서 입력은 엄격히 금지되며, 법령·사실 관계는 공무원이 최종 검증해야 합니다.',
      },
      aiGuide: {
        badPrompt: '주민 민원 내용 그대로 넣고 회신 공문 써줘.',
        goodPrompt:
          '개인정보를 모두 비식별화한 가상 민원 사례야. 관련 법령 근거와 처리 절차를 시민이 이해하기 쉽게 구조화하는 공문서 목차 템플릿을 제안해줘.',
        tip: '공공 분야에서는 개인정보·내부 자료 유출 금지가 최우선입니다. 비식별화된 구조 설계와 압박 면접 꼬리질문 연습에 AI를 쓰세요.',
      },
    },

    // Tier 1
    {
      id: 'gov-mid-exam',
      label: '필기 합격 실력 완성',
      description:
        '공통과목 85점+ 기본기와 행정법 또는 행정학 전공 기출 체계를 확립한 필기 돌파 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['gov-korean-eng', 'gov-law'],
        ['gov-korean-eng', 'gov-admin'],
      ],
    },
    {
      id: 'gov-mid-practical',
      label: '공직 실무 자격 & 면접 대응',
      description:
        '공인 행정 실무 자격증과 공직가치 모의면접·보안 준수 보고서 작성 능력을 갖춘 최종 합격 준비 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['gov-interview', 'gov-ai-work']],
    },

    // Tier 2
    {
      id: 'gov-job-9th',
      label: '9급 일반행정 공무원',
      description:
        '법령·정책 필기 실력과 공인 행정 자격, 시민 중심 소통력·보안 의식을 갖춘 공직자입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['gov-mid-exam', 'gov-mid-practical']],
      requiredMinStats: {
        theory: 80,
        practice: 65,
        problemSolving: 75,
        creativity: 50,
        communication: 75,
        aiLiteracy: 55,
      },
    },
  ],
  edges: [
    { source: 'gov-korean-eng', target: 'gov-mid-exam' },
    { source: 'gov-law', target: 'gov-mid-exam' },
    { source: 'gov-admin', target: 'gov-mid-exam' },
    { source: 'gov-interview', target: 'gov-mid-practical' },
    { source: 'gov-ai-work', target: 'gov-mid-practical' },
    { source: 'gov-mid-exam', target: 'gov-job-9th' },
    { source: 'gov-mid-practical', target: 'gov-job-9th' },
  ],
};

export const MOCK_TREES: Record<string, CareerTree> = {
  'korean-teacher': KOREAN_TEACHER_TREE,
  'web-developer': WEB_DEV_TREE,
  'dev-explore': DEV_EXPLORE_TREE,
  'korean-chef': KOREAN_CHEF_TREE,
  'civil-servant': CIVIL_SERVANT_TREE,
};

export interface CareerPresetChip {
  id: string;
  label: string;
  tag: string;
  mode: 'FIXED' | 'OPEN';
  category: 'education' | 'tech' | 'culinary' | 'public';
  summary: string;
  keywords: string[];
  /** Holland RIASEC 표준 직무 흥미 프로파일 (0~100 수치 벡터) */
  riasecProfile: RiasecScores;
}

export const CAREER_PRESET_CHIPS: CareerPresetChip[] = [
  {
    id: 'korean-teacher',
    label: '국어강사',
    tag: '#국어강사',
    mode: 'FIXED',
    category: 'education',
    summary: '교원/ToKL 자격·평가원 기출 분석과 현장 시강·문항 제작을 갖춘 교육 전문가',
    keywords: ['국어', '강사', '교사', '교육', '문학', '학원'],
    riasecProfile: { R: 20, I: 65, A: 80, S: 95, E: 60, C: 55 },
  },
  {
    id: 'korean-chef',
    label: '한식 요리사',
    tag: '#한식요리사',
    mode: 'FIXED',
    category: 'culinary',
    summary: '한식조리기능사·현장 실무와 HACCP 위생·원가율 BOM 관리를 갖춘 셰프',
    keywords: ['요리', '한식', '셰프', '조리', '식당', '음식'],
    riasecProfile: { R: 95, I: 35, A: 80, S: 50, E: 70, C: 55 },
  },
  {
    id: 'civil-servant',
    label: '9급 공무원',
    tag: '#9급공무원',
    mode: 'FIXED',
    category: 'public',
    summary: '국가직 필기 기출 돌파와 컴활/한능검 자격·공직가치 면접을 갖춘 공직자',
    keywords: ['공무원', '행정', '9급', '공직', '정책', '법'],
    riasecProfile: { R: 35, I: 55, A: 25, S: 75, E: 50, C: 95 },
  },
  {
    id: 'web-developer',
    label: '웹 개발자',
    tag: '#웹개발자',
    mode: 'FIXED',
    category: 'tech',
    summary: '웹 접근성·SPA 배포·정보처리기사와 PR 협업·테스트 검증을 갖춘 개발자',
    keywords: ['웹', '프론트엔드', '리액트', '웹개발자', 'frontend'],
    riasecProfile: { R: 70, I: 90, A: 65, S: 45, E: 55, C: 65 },
  },
  {
    id: 'dev-explore',
    label: '개발자 (탐색모드)',
    tag: '#개발자(탐색모드)',
    mode: 'OPEN',
    category: 'tech',
    summary: 'SQLD·ADsP·리눅스마스터·배포 산출물 조합에 따라 도달 가능 IT 직무 탐색',
    keywords: ['개발자', 'it', '프로그래밍', '탐색', '데이터', '백엔드', 'ai'],
    riasecProfile: { R: 75, I: 95, A: 55, S: 45, E: 55, C: 70 },
  },
];

/**
 * Matches user search query against built-in high-quality Mock Trees.
 */
export function findMatchingMockTree(query: string): CareerTree | null {
  const normalized = query.trim().toLowerCase().replace(/\s+/g, '');
  if (!normalized) return null;

  if (normalized.includes('국어') || normalized.includes('강사')) {
    return KOREAN_TEACHER_TREE;
  }
  if (
    normalized.includes('요리') ||
    normalized.includes('한식') ||
    normalized.includes('셰프')
  ) {
    return KOREAN_CHEF_TREE;
  }
  if (
    normalized.includes('공무원') ||
    normalized.includes('9급') ||
    normalized.includes('행정')
  ) {
    return CIVIL_SERVANT_TREE;
  }
  if (normalized.includes('웹개발') || normalized.includes('프론트')) {
    return WEB_DEV_TREE;
  }
  if (
    normalized === '개발자' ||
    normalized.includes('탐색') ||
    normalized === 'it' ||
    normalized === '코딩'
  ) {
    return DEV_EXPLORE_TREE;
  }

  return null;
}
