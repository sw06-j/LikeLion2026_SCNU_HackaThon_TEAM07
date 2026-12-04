import { CareerTree, RiasecScores } from '../types/career';

export const KOREAN_TEACHER_TREE: CareerTree = {
  id: 'korean-teacher',
  mode: 'FIXED',
  title: '국어강사 테크트리 (4단계 · 마스터 트랙)',
  nodes: [
    // Tier 0: Atomic LEAF Nodes
    {
      id: 'kr-lit',
      skillCode: 'SKILL-KR-TEACHER-CERT',
      label: '중등 정교사(2급) 국어 자격',
      description:
        '국어교육 교원자격 또는 국가공인 국어능력인증시험(ToKL) 2급 이상을 취득해 교과 전문성을 공적으로 증명합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '중등학교 정교사(2급) 국어 자격증 또는 ToKL 2급 이상(160점+) 성적표 보유',
      officialSource: '교육부 / 한국언어문화연구원 (ToKL)',
      statsWeight: { theory: 20, communication: 12, creativity: 10 },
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
      skillCode: 'SKILL-KR-GRAMMAR',
      label: '한국어교원 3급 자격',
      description:
        '음운 변동, 형태소, 통사론 및 한글맞춤법 규범을 학문적 체계에 맞춰 정확히 검증·설명할 수 있는 자격을 갖춥니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국어교원 3급(양성과정+검정시험) 취득 또는 대학 국어문법론·국어학개론 B+ 이상 이수',
      officialSource: '문화체육관광부 / 국립국어원',
      statsWeight: { theory: 22, problemSolving: 16 },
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
      skillCode: 'SKILL-KR-READING',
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
      statsWeight: { theory: 18, problemSolving: 20, creativity: 10 },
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
      skillCode: 'SKILL-LECTURE-DEMO',
      label: '학원 시범강의(시강) 10회+',
      description:
        '실제 학생 또는 채용 심사위원 앞에서 15~50분 단위 판서 시범강의(시강)와 질의응답을 수행한 현장 경력을 쌓습니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXPERIENCE',
      verificationCriteria:
        '학원 강사 채용 시범강의(시강) 또는 과외/멘토링 정규 수업 10회 이상 수행 및 녹화 피드백 완료',
      officialSource: 'NCS 교과교육 · 학원 현장 실무',
      statsWeight: { practice: 22, communication: 24, creativity: 8 },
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
          '효과적인 판서는 텍스트 복사가 아니라 지문의 논리 위계와 대조 관계를 한눈에 보이게 구조화하는 시각적 지도 역할을 합니다.',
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
      skillCode: 'SKILL-EXAM-AUTHOR',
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
      statsWeight: { practice: 18, problemSolving: 18, creativity: 16 },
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
      skillCode: 'SKILL-RUBRIC-FEEDBACK',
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
      statsWeight: { practice: 14, communication: 16, aiLiteracy: 30, creativity: 12 },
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
    {
      id: 'kr-curriculum',
      skillCode: 'SKILL-CURRICULUM-DESIGN',
      label: '자체 국어 단행본 교재 1권 집필',
      description:
        '학년·등급별 1년 단위 학습 로드맵과 기출·자체 문항을 체계화한 단행본 교재를 직접 기획·편집합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '12주 이상 정규 커리큘럼 설계서 및 100페이지 이상 자체 국어 교재(PDF/인쇄본) 1권 완성',
      officialSource: 'NCS 교육과정개발 · 출판 실무',
      statsWeight: { theory: 14, practice: 16, creativity: 20, communication: 14 },
      quiz: {
        question:
          '수험생 대상 1년 국어 커리큘럼을 설계할 때 가장 효과적인 단계별 나선형 배치 순서는?',
        options: [
          '1월부터 실전 모의고사만 무한 반복하고 11월에 기초 개념을 배운다',
          '개념·독해 구조화(기초) → 평가원 기출 분석(체화) → 변형·실전 모의고사(응용) 순으로 점진 심화한다',
          '문법만 10개월 배우고 문학·독서는 시험 전날 요약한다',
          '학생 수준과 무관하게 모든 반에 최고난도 사설 문제만 배포한다',
        ],
        correctIndex: 1,
        explanation:
          '기초 원리 → 기출 체화 → 실전 응용 순의 단계적 커리큘럼이 학생의 성적 향상과 이탈 방지에 가장 효과적입니다.',
      },
      aiGuide: {
        badPrompt: '고3 국어 1년 커리큘럼 표 만들어줘.',
        goodPrompt:
          '3~4등급 고3 학생 대상 12주 독서 집중반 커리큘럼 초안이야. 주차별 난이도 급상승 구간이 있는지 학습 심리 관점에서 점검해줘.',
        tip: '교재와 커리큘럼은 강사의 브랜드 자산입니다. 학생 오답 데이터를 반영해 직접 목차를 설계하세요.',
      },
    },

    // Tier 1: Sub-competency COMPOSITE
    {
      id: 'kr-mid-content',
      skillCode: 'SKILL-KR-CONTENT',
      label: '교과 내용 전문성',
      description:
        '공신력 있는 국어 자격을 기반으로 문법 체계 또는 평가원 기출 1등급 독해력을 완성하고 종합 퀴즈를 통과합니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [
        ['kr-lit', 'kr-grammar'],
        ['kr-lit', 'kr-reading'],
      ],
      quiz: {
        question:
          '[교과 종합 검증] 고전시가 수업 중 학생이 "왜 현대어 풀이를 다 외웠는데도 보기의 낯선 작품 적용 문제를 틀릴까요?"라고 물었을 때 가장 본질적인 진단과 처방은?',
        options: [
          '고전 어휘 500개를 더 암기하도록 숙제를 늘린다',
          '개별 구절 암기가 아니라 <보기>의 준거(시대·화자 처지)를 시어와 1:1 대응시키는 구조적 독해 훈련이 부족함을 진단한다',
          '고전시가는 포기하고 현대시만 풀라고 조언한다',
          '작품 전체를 원문 그대로 받아쓰기 시킨다',
        ],
        correctIndex: 1,
        explanation:
          '수능 문학은 암기 시험이 아니라 <보기>의 해석 기준을 작품의 구체적 시어·상황에 대응시키는 적용 능력 평가입니다.',
      },
    },
    {
      id: 'kr-mid-delivery',
      skillCode: 'SKILL-KR-DELIVERY',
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

    // Tier 2: Specialist Job Titles
    {
      id: 'kr-job-master',
      skillCode: 'TITLE-KR-TEACHER',
      label: '프로 국어강사',
      description:
        '검증된 교과 자격·기출 분석력과 현장 강의·평가 설계력을 모두 갖춘 국어 교육 전문가입니다.',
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
        aiLiteracy: 50,
      },
    },
    {
      id: 'kr-job-director',
      skillCode: 'TITLE-KR-CONTENT-DIRECTOR',
      label: '국어 교재 · 모의고사 출제위원',
      description:
        '교과 전문성과 자체 변형 문항 집필, 연간 커리큘럼·교재 출판 역량을 갖춘 교육 콘텐츠 디렉터입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['kr-mid-content', 'kr-exam', 'kr-curriculum']],
      requiredMinStats: {
        theory: 80,
        practice: 70,
        problemSolving: 80,
        creativity: 75,
        communication: 65,
        aiLiteracy: 50,
      },
    },

    // Tier 3: Master Prestige Title
    {
      id: 'kr-master-star',
      skillCode: 'TITLE-STAR-LECTURER',
      label: '대표 일타 강사 · 국어연구소장',
      description:
        '프로 국어강사와 교재·모의고사 출제위원 역량을 모두 완수한 최상위 교육 전문가 칭호입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [['kr-job-master', 'kr-job-director']],
      requiredMinStats: {
        theory: 85,
        practice: 80,
        problemSolving: 80,
        creativity: 80,
        communication: 85,
        aiLiteracy: 60,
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
    { source: 'kr-mid-content', target: 'kr-job-director' },
    { source: 'kr-exam', target: 'kr-job-director' },
    { source: 'kr-curriculum', target: 'kr-job-director' },
    { source: 'kr-job-master', target: 'kr-master-star' },
    { source: 'kr-job-director', target: 'kr-master-star' },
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
      skillCode: 'SKILL-HTML',
      label: 'HTML 시맨틱 마크업',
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
      skillCode: 'SKILL-CSS',
      label: 'CSS 반응형 레이아웃',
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
      skillCode: 'SKILL-JS',
      label: 'JavaScript 비동기 코딩테스트',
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
      skillCode: 'SKILL-REACT',
      label: 'React 컴포넌트 상태관리',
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
      label: 'Git 브랜치 PR 코드리뷰 10회+',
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
      skillCode: 'SKILL-HTTP',
      label: 'REST API 인증 통신 구현',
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
      skillCode: 'SKILL-OWASP',
      label: 'OWASP 웹 보안 취약점 점검',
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
  title: 'IT / 개발 종합 테크트리 (5단계 · 전직 공유)',
  nodes: [
    // ========================
    // Tier 0: Atomic LEAF Nodes (공유 고유번호 SKILL-* 부여)
    // ========================
    {
      id: 'exp-html',
      skillCode: 'SKILL-HTML',
      label: 'HTML 시맨틱 마크업',
      description:
        '웹 문서의 뼈대를 이루는 HTML5 시맨틱 태그와 ARIA 접근성 구조를 원자 단위로 익힙니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'W3C Markup Validator 오류 0건 및 시맨틱 태그 기반 웹 문서 1종 작성',
      officialSource: 'W3C HTML Standard / MDN',
      statsWeight: { theory: 10, practice: 10, communication: 6 },
      quiz: {
        question:
          'HTML5에서 페이지 내 액션(모달 열기 등)을 수행할 때 키보드 접근성을 기본 제공하는 가장 올바른 태그는?',
        options: ['<div onclick>', '<button type="button">', '<span role="text">', '<p>'],
        correctIndex: 1,
        explanation:
          '<button type="button">은 키보드 포커스와 Enter/Space 실행, 스크린 리더 역할이 기본 내장된 시맨틱 요소입니다.',
      },
      aiGuide: {
        badPrompt: '웹페이지 HTML 전체 짜줘.',
        goodPrompt:
          '내가 작성한 폼 HTML에서 스크린 리더 접근성 관점으로 놓친 label이나 ARIA 속성만 짚어줘.',
        tip: 'HTML은 가장 기본이 되는 원자 단위입니다. div 남발 습관을 AI 복붙으로 굳히지 마세요.',
      },
    },
    {
      id: 'exp-css',
      skillCode: 'SKILL-CSS',
      label: 'CSS 반응형 레이아웃',
      description:
        '브라우저 박스 모델, Flexbox/Grid, 미디어 쿼리를 이용해 다양한 화면 크기에 대응하는 레이아웃을 설계합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '모바일(375px)~데스크톱(1440px) 반응형 레이아웃 페이지 구현 및 Lighthouse Performance 90+',
      officialSource: 'W3C CSS / MDN Web Docs',
      statsWeight: { practice: 12, creativity: 14, problemSolving: 6 },
      quiz: {
        question:
          'CSS 애니메이션에서 Layout(Reflow)을 피하고 GPU 합성(Composite) 레이어로 부드럽게 이동시키는 속성은?',
        options: ['top / left', 'transform: translate()', 'margin-left', 'width / height'],
        correctIndex: 1,
        explanation:
          'transform은 브라우저 렌더링의 Layout·Paint를 건너뛰고 Composite 단계에서 처리되어 성능이 뛰어납니다.',
      },
      aiGuide: {
        badPrompt: '반응형 카드 CSS 코드 짜줘.',
        goodPrompt:
          'Grid로 3열 레이아웃을 짰는데 모바일 폭에서 가로 스크롤이 생겨. DevTools에서 원인 속성을 찾는 순서만 알려줘.',
        tip: '레이아웃이 깨졌을 때 원인을 진단하는 질문을 해야 실력이 늡니다.',
      },
    },
    {
      id: 'exp-js',
      skillCode: 'SKILL-JS',
      label: 'JavaScript (ES6+ 비동기)',
      description:
        '변수 스코프, 클로저, 이벤트 버블링, Promise/async-await 비동기 처리로 동적인 웹 로직을 구현합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '프로그래머스 Lv.1~2 JavaScript 문제 30제 자력 통과 및 비동기 fetch 구현',
      officialSource: 'ECMA-262 / 프로그래머스',
      statsWeight: { theory: 14, problemSolving: 16, practice: 10 },
      quiz: {
        question:
          '브라우저에서 버튼 클릭 이벤트가 하위 요소에서 상위 부모 요소로 전파되는 현상은?',
        options: [
          '이벤트 버블링 (Event Bubbling)',
          '호이스팅 (Hoisting)',
          '가비지 컬렉션',
          '트리 쉐이킹',
        ],
        correctIndex: 0,
        explanation:
          '이벤트가 발생한 타깃 요소에서 상위 조상 요소로 거슬러 올라가는 전파 방식을 이벤트 버블링이라고 합니다.',
      },
      aiGuide: {
        badPrompt: '비동기 fetch 코드 전체 짜줘.',
        goodPrompt:
          'Promise.then과 setTimeout의 출력 순서가 내 예상과 달라. 이벤트 루프 큐 우선순위 관점에서 힌트만 줘.',
        tip: '실행 순서를 스스로 예측하고 검증하는 습관이 디버깅 실력의 핵심입니다.',
      },
    },
    {
      id: 'exp-react',
      skillCode: 'SKILL-REACT',
      label: 'React 컴포넌트 설계',
      description:
        '선언적 UI 컴포넌트 설계, 단방향 데이터 흐름, Hooks 기반 상태 관리를 통해 확장 가능한 웹 앱을 만듭니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'React + TypeScript 기반 SPA 프로젝트 1건 배포 및 GitHub 공개',
      officialSource: 'React Official Docs / GitHub',
      statsWeight: { practice: 16, creativity: 12, problemSolving: 12 },
      quiz: {
        question:
          'React 리스트 렌더링에서 항목 순서 변경·삭제가 잦을 때 배열 index를 key로 쓰면 안 되는 이유는?',
        options: [
          'index는 숫자 타입이라 JSX에서 컴파일 에러가 나기 때문에',
          '항목 위치가 밀릴 때 React가 기존 컴포넌트 state를 잘못된 항목에 재사용하기 때문에',
          'React가 최대 10개 항목만 지원하기 때문에',
          'key 속성은 CSS 클래스와 충돌하기 때문에',
        ],
        correctIndex: 1,
        explanation:
          '고유 ID 대신 index를 key로 쓰면 항목 추가·삭제 시 reconciliation이 꼬여 잘못된 state가 남는 버그가 발생합니다.',
      },
      aiGuide: {
        badPrompt: '리액트 투두리스트 완성 코드 짜줘.',
        goodPrompt:
          'useEffect 안에서 setState를 호출했더니 무한 루프가 돌아. 코드 수정본 대신 의존성 배열 원리만 설명해줘.',
        tip: '상태의 소유권(Single Source of Truth)을 직접 설계해보세요.',
      },
    },
    {
      id: 'exp-java-syntax',
      skillCode: 'SKILL-JAVA-SYNTAX',
      label: 'Java 기초 문법 (JVM)',
      description:
        '정적 타입 시스템, JVM 메모리 구조, 제네릭, 컬렉션 프레임워크(List/Map/Set)와 예외 처리를 익힙니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        'Java 기반 자료구조/컬렉션 실습 및 코딩테스트 기초 30제 통과',
      officialSource: 'Oracle Java Docs / NCS 응용SW',
      statsWeight: { theory: 14, practice: 12, problemSolving: 12 },
      quiz: {
        question:
          'Java에서 문자열 내용을 비교할 때 `==` 연산자 대신 `.equals()` 메서드를 사용해야 하는 이유는?',
        options: [
          '`==` 연산자는 Java에서 문법 오류이기 때문에',
          '`==`는 객체의 메모리 참조(주소)를 비교하고, `.equals()`는 실제 문자열 값을 비교하기 때문에',
          '`.equals()`가 항상 100배 빠르기 때문에',
          'String은 기본형(primitive) 타입이기 때문에',
        ],
        correctIndex: 1,
        explanation:
          'Java의 String은 참조형 객체이므로 `==`는 참조 주소를 비교합니다. 문자열 내용 비교에는 반드시 `.equals()`를 써야 합니다.',
      },
      aiGuide: {
        badPrompt: '자바 HashMap 사용법 예제 코드 짜줘.',
        goodPrompt:
          'Java에서 ArrayList와 LinkedList 중 중간 삽입이 빈번한 상황에서 어느 쪽이 유리한지, 메모리 구조와 시간복잡도 관점으로 비교해줘.',
        tip: 'Java의 메모리(Stack/Heap)와 컬렉션 내부 구조를 이해해야 백엔드 장애를 잡을 수 있습니다.',
      },
    },
    {
      id: 'exp-java-oop',
      skillCode: 'SKILL-JAVA-OOP',
      label: '객체지향 설계 (OOP SOLID)',
      description:
        '캡슐화, 상속, 다형성, 인터페이스 분리와 SOLID 5대 원칙을 코드 구조에 적용하는 설계 기초입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '인터페이스 기반 다형성 및 SOLID 원칙을 적용한 도메인 모델 리팩토링 프로젝트 1건',
      officialSource: 'NCS SW아키텍처 / Clean Architecture',
      statsWeight: { theory: 16, problemSolving: 14, creativity: 10 },
      quiz: {
        question:
          'SOLID 원칙 중 "기존 코드를 수정하지 않고 새로운 기능을 확장할 수 있어야 한다"는 원칙은?',
        options: [
          'SRP (단일 책임 원칙)',
          'OCP (개방-폐쇄 원칙)',
          'LSP (리스코프 치환 원칙)',
          'ISP (인터페이스 분리 원칙)',
        ],
        correctIndex: 1,
        explanation:
          'OCP(Open-Closed Principle)는 인터페이스·추상화를 통해 확장에는 열려 있고 기존 코드 수정에는 닫혀 있는 구조를 지향합니다.',
      },
      aiGuide: {
        badPrompt: '결제 시스템 자바 OOP 코드 짜줘.',
        goodPrompt:
          '내가 작성한 결제 서비스 클래스에 if-else 분기가 너무 많아. OCP 원칙에 맞게 인터페이스로 분리하려면 어떤 역할을 추상화해야 할지 질문 형태로 유도해줘.',
        tip: 'OOP는 문법이 아니라 변경에 강한 경계를 나누는 훈련입니다.',
      },
    },
    {
      id: 'exp-http',
      skillCode: 'SKILL-HTTP',
      label: 'REST API 통신 원리',
      description:
        'HTTP 메서드, 상태 코드(2xx/4xx/5xx), 헤더, CORS, JWT 인증 흐름을 이해하고 서버 통신을 설계합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        'RESTful CRUD API 명세 작성 및 인증/에러 상태코드(401/403/404) 정상 동작 검증',
      officialSource: 'RFC 9110 HTTP Semantics',
      statsWeight: { theory: 14, practice: 14, problemSolving: 12 },
      quiz: {
        question:
          'REST API에서 인증 토큰이 없는 요청과, 로그인은 했지만 관리자 권한이 없는 요청에 반환할 올바른 상태 코드 쌍은?',
        options: ['404 / 500', '401 / 403', '200 / 201', '301 / 400'],
        correctIndex: 1,
        explanation:
          '401 Unauthorized는 미인증(로그인 필요), 403 Forbidden은 인증은 되었으나 접근 권한 부족을 뜻합니다.',
      },
      aiGuide: {
        badPrompt: 'JWT 로그인 코드 전체 짜줘.',
        goodPrompt:
          'Access Token 만료 시 Refresh Token으로 재발급하는 흐름을 시퀀스 다이어그램으로 그렸어. 보안상 탈취 위험이 있는 지점을 점검해줘.',
        tip: '네트워크 탭에서 실제 요청/응답 헤더를 직접 읽는 습관이 중요합니다.',
      },
    },
    {
      id: 'exp-sql',
      skillCode: 'SKILL-SQLD',
      label: 'SQLD (SQL 개발자) 국가공인 자격',
      description:
        '관계형 데이터 모델링, 정규화, JOIN·GROUP BY·서브쿼리 등 데이터베이스 핵심 실무를 국가공인 자격으로 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국데이터산업진흥원(Kdata) SQLD 국가공인 자격증 취득 (총점 60점+, 과목별 40%+)',
      officialSource: '한국데이터산업진흥원 (Kdata)',
      statsWeight: { theory: 16, problemSolving: 16, practice: 12 },
      quiz: {
        question:
          'SQL에서 GROUP BY로 그룹화된 집계 결과에 조건을 필터링할 때 사용하는 절은?',
        options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
        correctIndex: 1,
        explanation:
          'WHERE는 그룹화 이전 행을 필터링하고, HAVING은 GROUP BY 이후의 집계 함수 결과에 조건을 겁니다.',
      },
      aiGuide: {
        badPrompt: '월별 매출 상위 5개 상품 SQL 짜줘.',
        goodPrompt:
          '주문 테이블과 상품 테이블을 LEFT JOIN 했는데 행 수가 뻥튀기됐어. 1:N 카디널리티 관점에서 중복 원인을 설명해줘.',
        tip: 'AI가 짠 쿼리는 문법이 맞아도 숫자가 틀릴 수 있습니다. 항상 행 수를 검증하세요.',
      },
    },
    {
      id: 'exp-linux',
      skillCode: 'SKILL-LINUX',
      label: '리눅스마스터 2급',
      description:
        '리눅스 OS 명령어, 프로세스/포트 관리, 권한 제어와 셸 스크립트 기반 서버 운영을 익힙니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        'KAIT 리눅스마스터 2급 자격 취득 또는 리눅스 서버 systemd 서비스 배포 1회 이상',
      officialSource: '한국정보통신진흥협회 (KAIT)',
      statsWeight: { practice: 16, problemSolving: 12, theory: 10 },
      quiz: {
        question:
          '리눅스 서버에서 특정 포트(8080)를 점유 중인 프로세스(PID)를 확인할 때 쓰는 대표 명령어는?',
        options: ['mkdir -p 8080', 'ss -tulpn (또는 lsof -i :8080)', 'chmod 777 8080', 'tar -xvf 8080'],
        correctIndex: 1,
        explanation:
          'ss -tulpn 또는 lsof -i :포트 명령어로 열린 소켓과 해당 포트를 사용 중인 프로세스를 추적할 수 있습니다.',
      },
      aiGuide: {
        badPrompt: '도커 배포 스크립트 다 짜줘.',
        goodPrompt:
          '배포 후 502 Bad Gateway가 떴어. 리버스 프록시(Nginx)와 백엔드 프로세스 로그를 순서대로 진단하는 체크리스트를 알려줘.',
        tip: '인프라 설정을 이해 없이 복붙하면 장애 시 복구가 불가능합니다.',
      },
    },
    {
      id: 'exp-network',
      skillCode: 'SKILL-NETWORK',
      label: '네트워크관리사 2급 (TCP/IP)',
      description:
        'OSI 7계층, TCP 3-Way Handshake, 서브넷팅, DNS/TLS/방화벽 등 서버와 보안의 공통 기반을 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국정보통신자격협회(ICQA) 네트워크관리사 2급 취득 또는 TCP/IP 패킷 분석 실습 완료',
      officialSource: '한국정보통신자격협회 (ICQA)',
      statsWeight: { theory: 16, problemSolving: 14, practice: 10 },
      quiz: {
        question:
          'TCP 연결 수립 시 클라이언트와 서버가 신뢰성 있는 세션을 열기 위해 주고받는 3-Way Handshake 패킷 순서는?',
        options: [
          'ACK → FIN → RST',
          'SYN → SYN-ACK → ACK',
          'GET → POST → OK',
          'DNS → ARP → ICMP',
        ],
        correctIndex: 1,
        explanation:
          'TCP는 SYN(연결 요청) → SYN-ACK(수락 및 응답) → ACK(확인) 3단계를 거쳐 신뢰성 있는 연결을 수립합니다.',
      },
      aiGuide: {
        badPrompt: '서브넷 마스크 계산법 알려줘.',
        goodPrompt:
          '192.168.10.0/24 대역을 4개의 서브넷으로 나누려 해. 내가 계산한 네트워크/브로드캐스트 주소가 맞는지 검수해줘.',
        tip: '네트워크 기초는 서버 엔지니어와 보안 전문가 모두의 필수 공통 뿌리입니다.',
      },
    },
    {
      id: 'exp-docker',
      skillCode: 'SKILL-DOCKER',
      label: 'Docker 컨테이너 CI/CD 배포',
      description:
        'Dockerfile 멀티스테이지 빌드, 컨테이너 네트워크, GitHub Actions 기반 자동 테스트·배포 파이프라인을 구축합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'Docker 컨테이너 이미지 빌드 + GitHub Actions CI/CD 자동 배포 파이프라인 1건 구축',
      officialSource: 'Docker Docs / CNCF Cloud Native',
      statsWeight: { practice: 18, problemSolving: 14, creativity: 10 },
      quiz: {
        question:
          'Dockerfile에서 멀티스테이지 빌드(Multi-stage Build)를 사용하는 가장 큰 이유는?',
        options: [
          '컨테이너 안에서 브라우저 게임을 실행하기 위해',
          '빌드 도구·소스코드를 제외하고 실행에 필요한 산출물만 담아 최종 이미지 크기와 보안 취약점을 줄이기 위해',
          'Docker 데몬 없이 실행하기 위해',
          '로그 파일을 전부 삭제하기 위해',
        ],
        correctIndex: 1,
        explanation:
          '멀티스테이지 빌드는 최종 런타임 이미지에서 컴파일러와 불필요한 패키지를 제거해 경량화와 공격 표면 축소를 달성합니다.',
      },
      aiGuide: {
        badPrompt: 'Node.js Dockerfile 완성본 짜줘.',
        goodPrompt:
          '내가 작성한 Dockerfile 이미지 용량이 1.2GB나 돼. 레이어 캐싱과 alpine 멀티스테이지 관점에서 줄일 수 있는 지점 3가지만 짚어줘.',
        tip: '컨테이너 이미지가 왜 커지는지 레이어 구조를 직접 확인하는 습관이 중요합니다.',
      },
    },
    {
      id: 'exp-owasp',
      skillCode: 'SKILL-OWASP',
      label: 'OWASP Top 10 취약점 진단',
      description:
        'SQL Injection, XSS, CSRF, SSRF, 취약한 인증 등 웹 애플리케이션 핵심 보안 취약점을 진단하고 방어합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'OWASP Top 10 체크리스트 기반 모의 취약점 진단 및 시큐어 코딩 패치 리포트 1건 작성',
      officialSource: 'OWASP Foundation / KISA 시큐어코딩',
      statsWeight: { problemSolving: 18, theory: 14, practice: 12 },
      quiz: {
        question:
          'SQL Injection 공격을 근본적으로 방어하기 위한 가장 표준적인 시큐어 코딩 기법은?',
        options: [
          'SQL 쿼리를 문자열 연결(`+`)로 조합한다',
          'Prepared Statement(바인딩 파라미터 쿼리)를 사용하여 코드와 사용자 입력 데이터를 분리한다',
          'HTML 주석으로 쿼리를 숨긴다',
          'DB 비밀번호를 클라이언트 JS 파일에 저장한다',
        ],
        correctIndex: 1,
        explanation:
          'Prepared Statement는 SQL 구문과 사용자 입력값을 분리해 입력값이 SQL 명령어로 해석되는 것을 원천 차단합니다.',
      },
      aiGuide: {
        badPrompt: 'SQL 인젝션 방어 코드 써줘.',
        goodPrompt:
          '내가 만든 검색 API에서 입력값 검증이 부족한 것 같아. 파라미터 바인딩과 화이트리스트 검증 관점에서 취약 가능한 시나리오 2가지를 알려줘.',
        tip: '공격 원리를 이해해야 AI가 짜준 코드의 보안 구멍을 찾아낼 수 있습니다.',
      },
    },
    {
      id: 'exp-crypto',
      skillCode: 'SKILL-CRYPTO',
      label: '정보보안기사 필기 (암호인증)',
      description:
        '대칭키/공개키 암호, 해시+솔트(bcrypt/scrypt), TLS 인증서, 접근통제(RBAC) 등 정보보안 이론을 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        'KISA 정보보안기사(또는 산업기사) 필기 합격 또는 암호/인증 기출 80점+ 달성',
      officialSource: '한국인터넷진흥원 (KISA) / Q-Net',
      statsWeight: { theory: 20, problemSolving: 16 },
      quiz: {
        question:
          '사용자 비밀번호를 DB에 저장할 때 단순 SHA-256 대신 랜덤 Salt를 포함한 느린 해시(bcrypt/scrypt/Argon2)를 사용하는 이유는?',
        options: [
          '비밀번호를 나중에 원본으로 복호화해서 이메일로 보내주기 위해',
          '레인보우 테이블 공격과 GPU 무차별 대입(Brute-force) 공격을 지연·무력화하기 위해',
          'DB 용량을 1바이트로 줄이기 위해',
          'HTTPS 없이 평문 통신을 하기 위해',
        ],
        correctIndex: 1,
        explanation:
          '고유 Salt는 동일 비밀번호의 해시 충돌(레인보우 테이블)을 막고, 느린 키 유도 함수는 오프라인 브루트포스 비용을 극대화합니다.',
      },
      aiGuide: {
        badPrompt: '대칭키 공개키 차이 표로 정리해줘.',
        goodPrompt:
          'TLS 핸드셰이크에서 왜 전체 통신을 공개키(RSA)로 하지 않고 키 교환에만 공개키를 쓰고 실제 데이터는 대칭키(AES)로 암호화하는지 내가 정리한 설명을 검수해줘.',
        tip: '보안 자격 이론은 실제 TLS·JWT 구현과 연결해 이해하면 오래 남습니다.',
      },
    },
    {
      id: 'exp-python',
      skillCode: 'SKILL-PYTHON',
      label: 'Python 자동화 스크립트',
      description:
        'Python 핵심 문법, 제너레이터, 파일·CSV 처리와 자동화 스크립트를 간결하게 작성합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'Python 기반 CSV 정제 및 API 자동화 스크립트 3종 GitHub 구현',
      officialSource: 'Python Software Foundation (PSF)',
      statsWeight: { theory: 12, practice: 14, problemSolving: 12 },
      quiz: {
        question:
          'Python에서 수백 MB의 대용량 로그 파일을 메모리 폭발 없이 한 줄씩 읽는 가장 올바른 방법은?',
        options: [
          'f.readlines()로 전체를 리스트에 로드한다',
          '파일 객체를 직접 순회(for line in f)하거나 제너레이터(yield)를 사용한다',
          '전체 파일을 하나의 문자열 변수에 합친다',
          '모든 줄을 전역 딕셔너리에 캐싱한다',
        ],
        correctIndex: 1,
        explanation:
          '파일 이터레이터와 제너레이터는 지연 평가로 한 줄씩만 메모리에 올리므로 대용량 처리에 안전합니다.',
      },
      aiGuide: {
        badPrompt: 'CSV 읽어서 평균 구하는 파이썬 코드 짜줘.',
        goodPrompt:
          '내가 짠 CSV 파싱 함수가 대용량에서 메모리를 너무 많이 써. 제너레이터로 리팩토링할 포인트만 힌트로 줘.',
        tip: '파이썬은 직접 디버깅하며 메모리·타입 오류를 잡아보는 훈련이 중요합니다.',
      },
    },
    {
      id: 'exp-stats',
      skillCode: 'SKILL-ADSP',
      label: 'ADsP (데이터분석 준전문가)',
      description:
        '데이터 이해, 분포 해석, 이상치 처리, 가설 검정 등 통계 기반 분석 능력을 국가공인 자격으로 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국데이터산업진흥원(Kdata) ADsP 국가공인 자격증 취득 (총점 60점+, 과목별 40%+)',
      officialSource: '한국데이터산업진흥원 (Kdata)',
      statsWeight: { theory: 16, problemSolving: 14, communication: 12 },
      quiz: {
        question:
          '극단적 이상치(Outlier)가 포함된 소득 데이터에서 집단의 대표값을 왜곡 없이 보기에 가장 적합한 지표는?',
        options: ['산술평균 (Mean)', '중앙값 (Median)', '최댓값 (Max)', '범위 (Range)'],
        correctIndex: 1,
        explanation:
          '중앙값(Median)은 크기순 배열의 가운데 값이므로 극단적 이상치에 흔들리지 않습니다.',
      },
      aiGuide: {
        badPrompt: '이 데이터 분석 보고서 써줘.',
        goodPrompt:
          '이탈률 평균만 보고 결론을 내렸는데, 이상치 때문에 해석이 왜곡될지 확인하려면 어떤 분포 지표를 추가로 봐야 할까?',
        tip: 'AI에게 보고서를 맡기지 말고 가설의 허점을 반박해달라고 요청하세요.',
      },
    },
    {
      id: 'exp-ai-api',
      skillCode: 'SKILL-LLM-API',
      label: 'LLM API 출력 검증 파이프라인',
      description:
        'LLM Structured Output, Grounding 검색, 코드 기반 Validator로 환각을 차단하는 AI 엔지니어링 기초입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        'LLM API + 스키마 유효성 검증기(Validator) 및 오류 재시도 파이프라인 적용 미니 서비스 1건',
      officialSource: 'OWASP LLM Top 10 / AI 엔지니어링',
      statsWeight: { aiLiteracy: 32, creativity: 16, communication: 12, practice: 10 },
      quiz: {
        question:
          'LLM이 생성한 JSON 응답을 서비스에 바로 반영하기 전에 코드 기반 Validator를 거치는 이유는?',
        options: [
          'JSON 용량을 늘리기 위해',
          'LLM 환각(없는 키·잘못된 참조)이나 스키마 이탈로 인한 런타임 장애를 차단하기 위해',
          'API 비용을 무료로 만들기 위해',
          '브라우저를 강제 새로고침하기 위해',
        ],
        correctIndex: 1,
        explanation:
          '확률적 생성 모델의 출력을 결정론적 코드 검증기로 통제해야 프로덕션 안정성을 보장할 수 있습니다.',
      },
      aiGuide: {
        badPrompt: '챗봇 프롬프트 좋게 고쳐줘.',
        goodPrompt:
          'JSON 스키마 응답을 받는데 가끔 없는 ID를 참조해. Validator 실패 시 Self-Correction 재시도 루프를 설계하는 패턴을 비교해줘.',
        tip: 'AI 출력을 통제하고 검증하는 하네스 설계가 AI 시대 개발자의 핵심 차별점입니다.',
      },
    },

    // =========================================
    // Tier 1: Sub-technology COMPOSITE Sub-trees
    // =========================================
    {
      id: 'exp-sub-java',
      skillCode: 'SKILL-JAVA',
      label: 'Java (언어 · 객체지향 완성)',
      description:
        'Java 기초 문법과 객체지향 설계(OOP/SOLID)를 모두 통과하면 해금되는 백엔드 핵심 언어 테크트리입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['exp-java-syntax', 'exp-java-oop']],
      quiz: {
        question:
          '[Java 종합 검증] Spring 등 Java 백엔드에서 구현체(MySQLRepo) 대신 인터페이스(UserRepo)에 의존하도록 주입(DI)하는 주된 이유는?',
        options: [
          '인터페이스가 클래스보다 실행 속도가 10배 빠르기 때문에',
          '구현체 교체·테스트 모킹 시 비즈니스 로직 코드를 수정하지 않는 낮은 결합도(OCP/DIP)를 얻기 위해',
          'Java에서는 클래스를 2개 이상 만들 수 없기 때문에',
          'SQL 쿼리를 자동으로 암호화해주기 때문에',
        ],
        correctIndex: 1,
        explanation:
          '추상화(인터페이스)에 의존하면 DB 교체나 단위 테스트용 가짜 객체(Mock) 주입 시 서비스 로직을 고치지 않아도 됩니다.',
      },
    },
    {
      id: 'exp-sub-infra',
      skillCode: 'SKILL-SYS-INFRA',
      label: '리눅스 · 네트워크 인프라',
      description:
        '리눅스 OS 운영과 TCP/IP 네트워크 지식을 결합한 서버·보안 공통 인프라 기반입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['exp-linux', 'exp-network']],
    },
    {
      id: 'exp-sub-sec',
      skillCode: 'SKILL-SEC-CORE',
      label: '정보보안 핵심 (취약점 · 암호)',
      description:
        'OWASP 웹 취약점 진단과 정보보안기사 암호/인증 체계를 결합하고 종합 퀴즈를 통과하면 해금됩니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['exp-owasp', 'exp-crypto']],
      quiz: {
        question:
          '[보안 종합 검증] Zero Trust(제로 트러스트) 보안 아키텍처의 가장 핵심적인 기본 원칙은?',
        options: [
          '사내 내부망 접속자는 인증 없이 모든 서버에 접근을 허용한다',
          '내부·외부를 막론하고 "절대 신뢰하지 않고 항상 검증(Never Trust, Always Verify)"하며 최소 권한만 부여한다',
          '방화벽 1대만 설치하면 내부 암호화는 생략한다',
          '모든 직원에게 관리자(root) 계정을 공유한다',
        ],
        correctIndex: 1,
        explanation:
          'Zero Trust는 경계 기반 신뢰를 폐기하고 모든 요청의 신원·권한·맥락을 매번 검증합니다.',
      },
    },
    {
      id: 'exp-sub-pydata',
      skillCode: 'SKILL-PYDATA',
      label: 'Python 데이터 분석 핵심',
      description:
        'Python 프로그래밍 기초와 ADsP 통계 분석 자격을 결합해 데이터 전처리·분석 파이프라인을 구성합니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['exp-python', 'exp-stats']],
    },

    // =========================================
    // Tier 2: Domain Track Sibling COMPOSITE Nodes
    // =========================================
    {
      id: 'exp-mid-fe',
      skillCode: 'SKILL-TRACK-FE',
      label: '프론트엔드 (Frontend)',
      description:
        '(HTML + CSS + JS) 기본 3종 또는 (HTML + React) 조합을 완료하고 종합 퀴즈를 통과하면 해금됩니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['exp-html', 'exp-css', 'exp-js'],
        ['exp-html', 'exp-react'],
      ],
      quiz: {
        question:
          '[프론트엔드 종합 검증] SPA(React 등)에서 초기 화면 로딩 속도(LCP)와 검색엔진 최적화(SEO)를 동시에 개선하기 위해 도입하는 대표 전략은?',
        options: [
          '모든 이미지를 10MB 원본 BMP 파일로 넣는다',
          '코드 스플리팅(Lazy Loading) 및 SSR/SSG(서버 사이드 렌더링) 적용',
          'CSS 파일을 전부 삭제한다',
          '모든 API 호출을 동기(Synchronous) XHR로 바꾼다',
        ],
        correctIndex: 1,
        explanation:
          '코드 스플리팅으로 초기 JS 번들을 줄이고 SSR/SSG로 완성된 HTML을 먼저 전달하면 LCP와 SEO가 모두 크게 개선됩니다.',
      },
    },
    {
      id: 'exp-mid-be',
      skillCode: 'SKILL-TRACK-BE',
      label: '백엔드 · 서버 (Backend)',
      description:
        'Java 서브트리와 HTTP/SQLD 조합 또는 Python+SQLD 조합을 완료하고 서버 종합 퀴즈를 통과하면 해금됩니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['exp-sub-java', 'exp-http'],
        ['exp-sub-java', 'exp-sql'],
        ['exp-python', 'exp-sql'],
      ],
      quiz: {
        question:
          '[백엔드 종합 검증] 계좌 이체(A 출금 + B 입금) 도중 서버 장애가 나더라도 둘 다 취소되어 데이터 정합성을 보장하는 DB 트랜잭션 특성은?',
        options: [
          '원자성 (Atomicity — All or Nothing)',
          '캐싱 (Caching)',
          '정규화 (Normalization)',
          '로드 밸런싱 (Load Balancing)',
        ],
        correctIndex: 0,
        explanation:
          'ACID 중 원자성(Atomicity)은 트랜잭션 내 연산이 전부 반영(Commit)되거나 전부 취소(Rollback)되도록 보장합니다.',
      },
    },
    {
      id: 'exp-mid-infra',
      skillCode: 'SKILL-TRACK-INFRA',
      label: '클라우드 · DevOps 인프라',
      description:
        '리눅스·네트워크 인프라에 Docker CI/CD 또는 HTTP 운영 지식을 결합한 서버 인프라 트랙입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['exp-sub-infra', 'exp-docker'],
        ['exp-sub-infra', 'exp-http'],
      ],
    },
    {
      id: 'exp-mid-sec',
      skillCode: 'SKILL-TRACK-SEC',
      label: '보안 엔지니어링',
      description:
        '정보보안 핵심과 네트워크·인프라 지식을 결합해 서비스 전반의 위협을 방어하는 보안 트랙입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['exp-sub-sec', 'exp-sub-infra'],
        ['exp-sub-sec', 'exp-http'],
      ],
    },
    {
      id: 'exp-mid-da',
      skillCode: 'SKILL-TRACK-DATA',
      label: '데이터 파이프라인',
      description:
        'Python 데이터 분석 핵심과 SQLD 데이터베이스 역량을 결합한 실전 데이터 분석 단계입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['exp-sub-pydata', 'exp-sql']],
    },

    // =========================================
    // Tier 3: Specialist Job Titles
    // =========================================
    {
      id: 'exp-job-fe',
      skillCode: 'TITLE-FE-DEV',
      label: '프론트엔드 개발자',
      description:
        '사용자 경험과 웹 화면 인터랙션을 책임지며 프로덕트 UI를 구현하는 전문 직무입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [['exp-mid-fe']],
      requiredMinStats: {
        theory: 60,
        practice: 75,
        problemSolving: 65,
        creativity: 75,
        communication: 65,
        aiLiteracy: 60,
      },
    },
    {
      id: 'exp-job-be',
      skillCode: 'TITLE-BE-DEV',
      label: '백엔드 개발자',
      description:
        '안정적인 Java/Python API 서버와 데이터베이스 아키텍처를 설계·운영하는 전문 직무입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [
        ['exp-mid-be', 'exp-linux'],
        ['exp-mid-be', 'exp-http'],
      ],
      requiredMinStats: {
        theory: 75,
        practice: 75,
        problemSolving: 80,
        creativity: 50,
        communication: 60,
        aiLiteracy: 55,
      },
    },
    {
      id: 'exp-job-server',
      skillCode: 'TITLE-SERVER-EXPERT',
      label: '서버 · DevOps 전문가',
      description:
        '백엔드와 클라우드·컨테이너 인프라를 통합 운영하며 무중단 대규모 트래픽을 감당하는 서버 전문가입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [['exp-mid-be', 'exp-mid-infra']],
      requiredMinStats: {
        theory: 75,
        practice: 85,
        problemSolving: 85,
        creativity: 55,
        communication: 65,
        aiLiteracy: 60,
      },
    },
    {
      id: 'exp-job-security',
      skillCode: 'TITLE-SECURITY-EXPERT',
      label: '보안 전문가',
      description:
        '웹 취약점 진단, 암호·인증 설계, 네트워크 인프라 방어를 총괄하는 정보보안 전문가입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [['exp-mid-sec', 'exp-sub-infra']],
      requiredMinStats: {
        theory: 85,
        practice: 75,
        problemSolving: 85,
        creativity: 60,
        communication: 65,
        aiLiteracy: 60,
      },
    },
    {
      id: 'exp-job-da',
      skillCode: 'TITLE-DATA-ANALYST',
      label: '데이터 분석가',
      description:
        '비즈니스 지표를 정의하고 SQL·통계 분석을 통해 의사결정의 근거를 제시하는 직무입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [['exp-mid-da']],
      requiredMinStats: {
        theory: 75,
        practice: 65,
        problemSolving: 75,
        creativity: 60,
        communication: 75,
        aiLiteracy: 60,
      },
    },
    {
      id: 'exp-job-ai',
      skillCode: 'TITLE-AI-BUILDER',
      label: 'AI 서비스 빌더',
      description:
        '프론트엔드 또는 데이터 파이프라인에 LLM 검증 설계력을 결합해 AI 프로덕트를 빠르게 구현하는 직무입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [
        ['exp-mid-fe', 'exp-ai-api'],
        ['exp-mid-da', 'exp-ai-api'],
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

    // =========================================
    // Tier 4: Master / Architect Prestige Titles (상위 전직 전문가!)
    // =========================================
    {
      id: 'exp-master-fs',
      skillCode: 'TITLE-FULLSTACK-ARCHITECT',
      label: '풀스택 아키텍트',
      description:
        '프론트엔드 개발자와 백엔드 개발자 직무를 모두 완수한 전방위 웹 시스템 아키텍트 칭호입니다.',
      type: 'COMPOSITE',
      tier: 4,
      unlocked: false,
      unlockConditions: [['exp-job-fe', 'exp-job-be']],
      requiredMinStats: {
        theory: 80,
        practice: 85,
        problemSolving: 85,
        creativity: 75,
        communication: 75,
        aiLiteracy: 65,
      },
    },
    {
      id: 'exp-master-devsecops',
      skillCode: 'TITLE-DEVSECOPS-MASTER',
      label: '클라우드 보안 아키텍트 (DevSecOps)',
      description:
        '서버 · DevOps 전문가와 보안 전문가를 모두 완수하면 해금되는 최상위 보안·인프라 아키텍트 칭호입니다.',
      type: 'COMPOSITE',
      tier: 4,
      unlocked: false,
      unlockConditions: [['exp-job-server', 'exp-job-security']],
      requiredMinStats: {
        theory: 85,
        practice: 85,
        problemSolving: 90,
        creativity: 65,
        communication: 75,
        aiLiteracy: 65,
      },
    },
  ],
  edges: [
    // Tier 0 -> Tier 1
    { source: 'exp-java-syntax', target: 'exp-sub-java' },
    { source: 'exp-java-oop', target: 'exp-sub-java' },
    { source: 'exp-linux', target: 'exp-sub-infra' },
    { source: 'exp-network', target: 'exp-sub-infra' },
    { source: 'exp-owasp', target: 'exp-sub-sec' },
    { source: 'exp-crypto', target: 'exp-sub-sec' },
    { source: 'exp-python', target: 'exp-sub-pydata' },
    { source: 'exp-stats', target: 'exp-sub-pydata' },
    // Tier 0/1 -> Tier 2
    { source: 'exp-html', target: 'exp-mid-fe' },
    { source: 'exp-css', target: 'exp-mid-fe' },
    { source: 'exp-js', target: 'exp-mid-fe' },
    { source: 'exp-react', target: 'exp-mid-fe' },
    { source: 'exp-sub-java', target: 'exp-mid-be' },
    { source: 'exp-http', target: 'exp-mid-be' },
    { source: 'exp-sql', target: 'exp-mid-be' },
    { source: 'exp-python', target: 'exp-mid-be' },
    { source: 'exp-sub-infra', target: 'exp-mid-infra' },
    { source: 'exp-docker', target: 'exp-mid-infra' },
    { source: 'exp-http', target: 'exp-mid-infra' },
    { source: 'exp-sub-sec', target: 'exp-mid-sec' },
    { source: 'exp-sub-infra', target: 'exp-mid-sec' },
    { source: 'exp-http', target: 'exp-mid-sec' },
    { source: 'exp-sub-pydata', target: 'exp-mid-da' },
    { source: 'exp-sql', target: 'exp-mid-da' },
    // Tier 2 -> Tier 3 (Specialist Jobs)
    { source: 'exp-mid-fe', target: 'exp-job-fe' },
    { source: 'exp-mid-be', target: 'exp-job-be' },
    { source: 'exp-linux', target: 'exp-job-be' },
    { source: 'exp-http', target: 'exp-job-be' },
    { source: 'exp-mid-be', target: 'exp-job-server' },
    { source: 'exp-mid-infra', target: 'exp-job-server' },
    { source: 'exp-mid-sec', target: 'exp-job-security' },
    { source: 'exp-sub-infra', target: 'exp-job-security' },
    { source: 'exp-mid-da', target: 'exp-job-da' },
    { source: 'exp-mid-fe', target: 'exp-job-ai' },
    { source: 'exp-mid-da', target: 'exp-job-ai' },
    { source: 'exp-ai-api', target: 'exp-job-ai' },
    // Tier 3 -> Tier 4 (Master / Architect Prestige)
    { source: 'exp-job-fe', target: 'exp-master-fs' },
    { source: 'exp-job-be', target: 'exp-master-fs' },
    { source: 'exp-job-server', target: 'exp-master-devsecops' },
    { source: 'exp-job-security', target: 'exp-master-devsecops' },
  ],
};

export const KOREAN_CHEF_TREE: CareerTree = {
  id: 'korean-chef',
  mode: 'FIXED',
  title: '한식 요리사 테크트리 (4단계 · 마스터 트랙)',
  nodes: [
    // Tier 0: Atomic LEAF Nodes
    {
      id: 'chef-written',
      skillCode: 'SKILL-KR-COOK-WRITTEN',
      label: '한식조리기능사 필기 합격',
      description:
        '식품위생학, 식품학, 조리이론 및 원가계산, 공중보건학 등 한식 조리의 이론 기초를 국가시험 필기로 검증합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '한국산업인력공단(Q-Net) 한식조리기능사 CBT 필기시험 60점 이상 합격',
      officialSource: '한국산업인력공단 (Q-Net)',
      statsWeight: { theory: 22, problemSolving: 12 },
      quiz: {
        question:
          '한식조리기능사 필기 식품위생학 기준에서 생어패류(회·굴 등)를 통해 여름철 가장 빈번히 발생하는 호염성 식중독균은?',
        options: ['보툴리누스균', '장염비브리오균', '황색포도상구균', '세레우스균'],
        correctIndex: 1,
        explanation:
          '장염비브리오균은 염분(2~4%)을 좋아하는 호염균으로 여름철 해수 온도 상승 시 어패류를 통해 감염됩니다.',
      },
      aiGuide: {
        badPrompt: '한식조리기능사 필기 요약본 다 뽑아줘.',
        goodPrompt:
          '식중독균(감염형 vs 독소형) 분류가 자꾸 헷갈려. 살모넬라·장염비브리오·황색포도상구균의 잠복기와 열 저항성 차이를 퀴즈 3문제로 내줘.',
        tip: '필기 기출은 단순 암기보다 "왜 이 온도에서 사멸하는가" 원리를 연결하면 실기 위생 감점까지 같이 잡힙니다.',
      },
    },
    {
      id: 'chef-practical',
      skillCode: 'SKILL-KR-COOK-PRACTICAL',
      label: '한식조리기능사 실기 31종 완주',
      description:
        '탕평채, 구절판, 너비아니구이 등 한식조리기능사 실기 31종 표준 품목을 규정 시간과 규격에 맞춰 조리합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국산업인력공단(Q-Net) 한식조리기능사 실기시험 60점 이상 최종 합격',
      officialSource: '한국산업인력공단 (Q-Net)',
      statsWeight: { practice: 26, problemSolving: 12 },
      quiz: {
        question:
          '한식조리기능사 실기 시험에서 중대 위생 감점 또는 실격 사유에 해당하는 행동은?',
        options: [
          '도마와 칼을 식재료(채소·육류) 교체 시마다 세척·소독한다',
          '생닭을 손질한 도마를 세척하지 않고 바로 숙채 나물을 썬다',
          '행주와 면보를 용도별로 구분하여 사용한다',
          '위생모 안으로 머리카락을 완전히 집어넣는다',
        ],
        correctIndex: 1,
        explanation:
          '생육류(특히 가금류)와 바로 섭취하는 채소류를 같은 도마에서 세척 없이 다루면 교차오염으로 중대 위생 감점 사유입니다.',
      },
      aiGuide: {
        badPrompt: '한식조리기능사 실기 31종 레시피 다 알려줘.',
        goodPrompt:
          '실기 품목 중 "탕평채"와 "오징어볶음"에서 수험생들이 가장 많이 감점당하는 썰기 규격(cm)과 제출 온도 체크리스트만 정리해줘.',
        tip: '실기는 감점 요인을 피하는 싸움입니다. 직접 조리 후 본인의 실수 포인트를 체크리스트와 대조하세요.',
      },
    },
    {
      id: 'chef-sauce',
      skillCode: 'SKILL-KR-COOK-IND',
      label: '한식조리산업기사 국가기술자격',
      description:
        '기능사 상위 등급인 한식조리산업기사 자격을 취득해 고급 전통 조리법과 주방 관리 이론을 공적으로 증명합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '한국산업인력공단(Q-Net) 한식조리산업기사 필기·실기 최종 합격',
      officialSource: '한국산업인력공단 (Q-Net)',
      statsWeight: { theory: 20, practice: 20, creativity: 14 },
      quiz: {
        question:
          '갈비찜·장조림 등 육류 조림을 부드럽게 만들 때, 결합조직(콜라겐)이 젤라틴으로 변성되도록 유도하는 올바른 열 제어법은?',
        options: [
          '처음부터 끝까지 최고 강불로 10분 만에 수분을 날린다',
          '초벌 후 약불에서 충분한 시간 동안 습열(끓이기·조리기)을 유지한다',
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
        tip: '황금 레시피 복붙은 재료 상태가 바뀌면 실패합니다. 원리적으로 복구하는 질문을 하세요.',
      },
    },
    {
      id: 'chef-heat',
      skillCode: 'SKILL-KITCHEN-EXP',
      label: '한식 주방 조리 실무 6개월+',
      description:
        '실제 한식당·호텔·단체급식 주방에서 피크타임 주문 처리, 재고 선입선출(FIFO), 화구 운영을 경험한 현장 경력입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXPERIENCE',
      verificationCriteria:
        '외식 업장·급식소·호텔 한식 주방 조리 실무 경력 6개월 이상 (경력증명서 또는 4대보험 가입 이력)',
      officialSource: 'NCS 한식조리 현장 실무 기준',
      statsWeight: { practice: 24, problemSolving: 18, communication: 14 },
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
      skillCode: 'SKILL-FOOD-HYGIENE',
      label: '식품위생교육 수료 (HACCP)',
      description:
        '식품위생법상 필수 건강진단결과서(보건증)와 법정 식품위생교육을 이수하고 HACCP 기반 교차오염 방지 체계를 준수합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '유효기간 내 보건증(건강진단결과서) + 한국외식업중앙회 식품위생교육 수료증(또는 위생사 면허) 보유',
      officialSource: '식품의약품안전처 / 보건복지부 (HACCP)',
      statsWeight: { theory: 18, problemSolving: 16, communication: 14 },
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
      skillCode: 'SKILL-MENU-BOM',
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
      statsWeight: { aiLiteracy: 26, creativity: 20, problemSolving: 16, communication: 12 },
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
    {
      id: 'chef-ops',
      skillCode: 'SKILL-RESTAURANT-OPS',
      label: '매장 손익(P&L) 위생등급제 운영',
      description:
        '인건비·임대료·식재료비(FL코스트) 손익계산서 관리와 식약처 음식점 위생등급제(매우우수) 기준을 충족하는 매장 운영 역량입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXPERIENCE',
      verificationCriteria:
        '월간 매장 손익계산서(FL코스트 60% 이하) 작성 및 식약처 음식점 위생등급제 평가표 자체 점검 완료',
      officialSource: '식품의약품안전처 / NCS 외식경영관리',
      statsWeight: { practice: 16, problemSolving: 18, communication: 18, creativity: 12 },
      quiz: {
        question:
          '외식 경영에서 매장의 수익성을 판단하는 핵심 지표인 "FL 코스트(Prime Cost)"는 어떤 두 비용의 합을 말하나요?',
        options: [
          '간판비 + 인테리어비',
          '식재료비(Food Cost) + 인건비(Labor Cost)',
          '배달 수수료 + 카드 수수료',
          '전기세 + 수도세',
        ],
        correctIndex: 1,
        explanation:
          'FL 코스트는 식재료비(F)와 인건비(L)의 합계로, 일반적으로 매출의 55~60% 이하로 관리해야 안정적인 영업이익이 납니다.',
      },
      aiGuide: {
        badPrompt: '식당 창업 사업계획서 써줘.',
        goodPrompt:
          '월 매출 3,500만 원 매장에서 식재료비 34%, 인건비 32%로 FL 코스트가 66%까지 올랐어. 객단가·회전율·피크타임 파트타임 배치 관점에서 진단 포인트를 알려줘.',
        tip: '요리 실력만으로 매장이 생존하지 않습니다. 숫자로 주방을 읽는 습관이 오너 셰프의 필수 조건입니다.',
      },
    },

    // Tier 1: Sub-certification & Operations COMPOSITE
    {
      id: 'chef-cert-basic',
      skillCode: 'SKILL-KR-COOK-CERT',
      label: '한식조리기능사 취득',
      description:
        '한식조리기능사 필기와 실기 31종을 모두 통과하고 종합 조리 검증 퀴즈를 마치면 해금됩니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['chef-written', 'chef-practical']],
      quiz: {
        question:
          '[한식조리기능사 종합] 한식 실기에서 두부전골이나 신선로 같은 국물 요리의 깔끔한 육수를 낼 때 거품(불순물)을 제거하는 올바른 타이밍은?',
        options: [
          '육수가 끓기 전 찬물 상태에서 휘저어 섞는다',
          '육수가 끓어오르기 시작할 때 떠오르는 응고 단백질·불순물을 국자로 걷어낸다',
          '조리가 완전히 끝나고 그릇에 담은 뒤 걷어낸다',
          '거품이 많을수록 깊은 맛이 나므로 절대 걷지 않는다',
        ],
        correctIndex: 1,
        explanation:
          '끓기 시작할 때 떠오르는 혈액·응고 단백질 거품을 걷어내야 맑고 잡내 없는 육수를 얻을 수 있습니다.',
      },
    },
    {
      id: 'chef-mid-kitchen',
      skillCode: 'SKILL-KITCHEN-OPS',
      label: '프로 주방 위생 & 원가 운영',
      description:
        '법정 위생 자격과 원가율 30% 이하 표준 레시피북(BOM) 설계를 결합한 주방 운영 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['chef-hygiene', 'chef-ai-menu']],
    },

    // Tier 2: Specialist Job Titles
    {
      id: 'chef-job-pro',
      skillCode: 'TITLE-KR-CHEF',
      label: '전문 한식 요리사',
      description:
        '한식조리기능사 자격을 기반으로 현장 주방 실무 또는 한식조리산업기사 숙련도를 갖춘 전문 셰프입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['chef-cert-basic', 'chef-heat'],
        ['chef-cert-basic', 'chef-sauce'],
      ],
      requiredMinStats: {
        theory: 65,
        practice: 85,
        problemSolving: 70,
        creativity: 65,
        communication: 60,
        aiLiteracy: 45,
      },
    },
    {
      id: 'chef-job-manager',
      skillCode: 'TITLE-KITCHEN-MANAGER',
      label: '주방 매니저 · 헤드셰프',
      description:
        'HACCP 위생, 표준 레시피 BOM 원가 관리, 매장 손익(P&L) 및 현장 동선을 총괄하는 주방 관리자입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['chef-mid-kitchen', 'chef-heat'],
        ['chef-mid-kitchen', 'chef-ops'],
      ],
      requiredMinStats: {
        theory: 65,
        practice: 75,
        problemSolving: 80,
        creativity: 70,
        communication: 75,
        aiLiteracy: 55,
      },
    },

    // Tier 3: Master Prestige Title
    {
      id: 'chef-job-master',
      skillCode: 'TITLE-KR-MASTER-CHEF',
      label: '오너 셰프 · 한식 조리장',
      description:
        '전문 한식 요리사와 주방 매니저·헤드셰프 역량을 모두 완수한 최상위 외식 전문가 칭호입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [['chef-job-pro', 'chef-job-manager']],
      requiredMinStats: {
        theory: 75,
        practice: 85,
        problemSolving: 80,
        creativity: 75,
        communication: 75,
        aiLiteracy: 60,
      },
    },
  ],
  edges: [
    { source: 'chef-written', target: 'chef-cert-basic' },
    { source: 'chef-practical', target: 'chef-cert-basic' },
    { source: 'chef-hygiene', target: 'chef-mid-kitchen' },
    { source: 'chef-ai-menu', target: 'chef-mid-kitchen' },
    { source: 'chef-cert-basic', target: 'chef-job-pro' },
    { source: 'chef-heat', target: 'chef-job-pro' },
    { source: 'chef-sauce', target: 'chef-job-pro' },
    { source: 'chef-mid-kitchen', target: 'chef-job-manager' },
    { source: 'chef-heat', target: 'chef-job-manager' },
    { source: 'chef-ops', target: 'chef-job-manager' },
    { source: 'chef-job-pro', target: 'chef-job-master' },
    { source: 'chef-job-manager', target: 'chef-job-master' },
  ],
};

export const CIVIL_SERVANT_TREE: CareerTree = {
  id: 'civil-servant',
  mode: 'FIXED',
  title: '9급 일반행정 공무원 테크트리 (4단계 · 승진 트랙)',
  nodes: [
    // Tier 0: Atomic LEAF Nodes
    {
      id: 'gov-kor',
      skillCode: 'SKILL-KR-READING',
      label: '9급 국어 추론형 기출 85점+',
      description:
        '개편된 인사혁신처 출제 기조(논리·추론형 독해 및 어휘·어법) 최근 5개년 기출을 85점 이상으로 돌파합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '최근 5개년 국가직/지방직 9급 국어 기출 실전 풀이 평균 85점 이상 달성',
      officialSource: '인사혁신처 사이버국가고시센터',
      statsWeight: { theory: 18, problemSolving: 18, communication: 10 },
      quiz: {
        question:
          '2025년 이후 개편된 국가직 9급 국어 출제 기조의 핵심 변화 방향은?',
        options: [
          '고전 문법 단순 암기 문항 비중을 90%로 확대',
          '단순 지식 암기 축소 및 공직 실무 중심의 논리·추론형 독해 강화',
          '국어 과목을 한자 필기시험으로 전면 대체',
          '주관식 시 창작 시험으로 전환',
        ],
        correctIndex: 1,
        explanation:
          '인사혁신처 출제 기조 전환에 따라 단순 암기보다 현장 문서 이해와 논리적 추론 독해 비중이 크게 강화되었습니다.',
      },
      aiGuide: {
        badPrompt: '공무원 국어 빈출 맞춤법 100개 정리해줘.',
        goodPrompt:
          '내가 틀린 9급 국어 논리 강화/약화 추론 기출 문제야. 정답을 바로 주지 말고, 전제와 결론 사이의 숨은 가정이 무엇인지 힌트만 줘.',
        tip: '국어 독해 역량은 국어강사·공무원 등 다양한 진로에서 공통으로 빛나는 핵심 기초입니다.',
      },
    },
    {
      id: 'gov-eng',
      skillCode: 'SKILL-GOV-ENG',
      label: '9급 실용 영어 기출 85점+',
      description:
        '공공 문서·이메일·실용 독해 중심의 국가직/지방직 9급 영어 기출을 제한 시간 내 85점 이상으로 해결합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '최근 5개년 국가직/지방직 9급 영어 기출 실전 풀이(20분 내) 평균 85점 이상 달성',
      officialSource: '인사혁신처 사이버국가고시센터',
      statsWeight: { theory: 16, problemSolving: 16, communication: 12 },
      quiz: {
        question:
          '공무원 영어 빈칸 추론 문항에서 접속부사 "However" 또는 "Nevertheless"가 등장했을 때 문맥을 읽는 올바른 전략은?',
        options: [
          '앞 문장과 완전히 동일한 내용을 그대로 반복해 찾는다',
          '앞 문장의 논지·방향과 대조·역접되는 핵심 내용을 빈칸 근거로 추적한다',
          '해당 문장은 함정이므로 읽지 않고 건너뛴다',
          '문장 길이만 가장 긴 선지를 고른다',
        ],
        correctIndex: 1,
        explanation:
          '역접 연결어는 글의 핵심 전환점을 표시하므로, 앞뒤 문장의 대조 관계를 잡으면 빈칸 근거를 정확히 찾을 수 있습니다.',
      },
      aiGuide: {
        badPrompt: '공무원 영어 필수 단어 100개 뽑아줘.',
        goodPrompt:
          '내가 자꾸 틀리는 공무원 영어 빈칸 추론 문제야. 정답은 숨기고 문맥상 단서가 되는 연결어와 재진술(Paraphrasing) 구간만 표시해줘.',
        tip: '단순 해석본을 읽기보다 논리적 단서(연결어·지시어)를 스스로 찾는 훈련이 중요합니다.',
      },
    },
    {
      id: 'gov-his',
      skillCode: 'SKILL-KR-HISTORY',
      label: '한국사능력검정시험 1급 (심화)',
      description:
        '국사편찬위원회 주관 한국사능력검정시험 심화 1급(80점+)을 취득해 공직 한국사 소양을 공인 인증받습니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '국사편찬위원회 한국사능력검정시험 심화 1급(80점 이상) 인증서 보유',
      officialSource: '국사편찬위원회',
      statsWeight: { theory: 18, problemSolving: 12 },
      quiz: {
        question:
          '조선 후기 영조와 정조 대에 붕당 간의 대립을 완화하고 왕권을 강화하기 위해 추진한 대표적 정책은?',
        options: ['과전법', '탕평책', '호패법', '대동법 폐지'],
        correctIndex: 1,
        explanation:
          '영조의 완론 탕평과 정조의 준론 탕평으로 대표되는 탕평책은 붕당 간 균형을 맞추고 왕권을 강화한 핵심 정책입니다.',
      },
      aiGuide: {
        badPrompt: '한국사 시대별 연표 다 정리해줘.',
        goodPrompt:
          '조선 후기 수치 체제 개편(영정법·대동법·균역법)의 배경과 결과 중 내가 헷갈린 부분을 OX 퀴즈 3문제로 점검해줘.',
        tip: '사건 암기보다 "배경 → 정책 → 결과"의 인과 흐름으로 정리해야 사료 제시형 문제를 풀 수 있습니다.',
      },
    },
    {
      id: 'gov-law',
      skillCode: 'SKILL-ADMIN-LAW',
      label: '행정법총론 기출 90점+',
      description:
        '행정행위의 효력, 취소소송 요건, 행정절차법 등 핵심 법리와 최신 대법원 판례를 체계적으로 정리합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '국가직/지방직 9급 행정법총론 최근 5개년 기출 90점 이상 달성 및 처분성 핵심 판례 노트 완성',
      officialSource: '인사혁신처 / 법제처 국가법령정보센터',
      statsWeight: { theory: 24, problemSolving: 20 },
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
      skillCode: 'SKILL-PUBLIC-ADMIN',
      label: '행정학개론 기출 85점+',
      description:
        '조직론, 인사·재무행정, 정책 결정 모형과 최신 지방자치·디지털정부 제도를 기출 수준으로 숙달합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'EXAM',
      verificationCriteria:
        '국가직/지방직 9급 행정학개론 최근 5개년 기출 85점 이상 달성 및 주요 이론 비교표 정리',
      officialSource: '인사혁신처 사이버국가고시센터',
      statsWeight: { theory: 20, communication: 12, problemSolving: 14 },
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
      id: 'gov-excel',
      skillCode: 'SKILL-COM-EXCEL',
      label: '컴퓨터활용능력 1급 (행정 데이터)',
      description:
        '스프레드시트 집계·함수와 데이터베이스(Access) 처리를 통해 공공 예산·민원 데이터를 정확하게 분석합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'CERTIFICATION',
      verificationCriteria:
        '대한상공회의소 컴퓨터활용능력 1급 필기·실기 최종 취득',
      officialSource: '대한상공회의소',
      statsWeight: { practice: 22, problemSolving: 16, aiLiteracy: 12 },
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
      skillCode: 'SKILL-GOV-INTERVIEW',
      label: '공직가치 상황형 모의면접 5회',
      description:
        '인사혁신처 5대 면접 평정요소 기반 상황형 모의면접과 개인정보 비식별화 보안 수칙을 준수한 정책·민원 보고서를 작성합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      category: 'ARTIFACT',
      verificationCriteria:
        '5분 발표·경험형·상황형 모의면접 5회 수행 및 비식별화 공공 정책/민원 회신 보고서 3건 작성',
      officialSource: '인사혁신처 공무원 면접 평정기준 / 개인정보보호법',
      statsWeight: { communication: 26, aiLiteracy: 24, creativity: 14, problemSolving: 14 },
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

    // Tier 1: Sub-domain COMPOSITE
    {
      id: 'gov-sub-common',
      skillCode: 'SKILL-GOV-COMMON',
      label: '공통과목(국·영·한) 필기 돌파',
      description:
        '국어·영어 기출 85점+와 한국사능력검정 1급을 모두 완성한 9급 공통과목 통과 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['gov-kor', 'gov-eng', 'gov-his']],
    },
    {
      id: 'gov-sub-major',
      skillCode: 'SKILL-GOV-MAJOR',
      label: '전공과목(행정법 · 행정학) 완성',
      description:
        '행정법총론과 행정학개론 기출을 모두 돌파하고 종합 공직 법령 퀴즈를 통과하면 해금됩니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['gov-law', 'gov-admin']],
      quiz: {
        question:
          '[행정 종합 검증] 행정청이 국민에게 불이익한 처분(예: 영업정지)을 하기 전에 당사자에게 의견 제출 기회를 부여해야 하는 행정절차법상 핵심 절차는?',
        options: [
          '사전통지 및 의견청취(청문·공청회·의견제출)',
          '사후 비공개 통보',
          '구두 즉시 집행',
          '제3자 대리 서명',
        ],
        correctIndex: 0,
        explanation:
          '행정절차법은 불이익 처분 시 당사자의 방어권을 보장하기 위해 사전통지와 의견청취 절차를 원칙으로 규정합니다.',
      },
    },

    // Tier 2: Specialist Job Titles
    {
      id: 'gov-job-9th',
      skillCode: 'TITLE-GOV-9TH',
      label: '9급 일반행정 공무원',
      description:
        '공통·전공 필기 실력과 공직가치 면접 대응력을 모두 갖춘 일반행정 공직자입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [
        ['gov-sub-common', 'gov-sub-major', 'gov-ai-work'],
        ['gov-sub-common', 'gov-law', 'gov-ai-work'],
      ],
      requiredMinStats: {
        theory: 80,
        practice: 60,
        problemSolving: 75,
        creativity: 50,
        communication: 75,
        aiLiteracy: 50,
      },
    },
    {
      id: 'gov-job-digital',
      skillCode: 'TITLE-DIGITAL-ADMIN',
      label: '디지털 공공행정 실무관',
      description:
        '컴활 1급 데이터 처리, 행정학 정책 체계, 보안 준수 AI 공공문서 실무를 결합한 디지털 행정 전문가입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['gov-excel', 'gov-admin', 'gov-ai-work']],
      requiredMinStats: {
        theory: 65,
        practice: 75,
        problemSolving: 75,
        creativity: 60,
        communication: 75,
        aiLiteracy: 65,
      },
    },

    // Tier 3: Master Prestige Title
    {
      id: 'gov-master-7th',
      skillCode: 'TITLE-GOV-POLICY-EXPERT',
      label: '7급 승진 · 핵심 정책기획관',
      description:
        '9급 일반행정 공무원과 디지털 공공행정 실무관 역량을 모두 완수한 최상위 공공 정책기획 칭호입니다.',
      type: 'COMPOSITE',
      tier: 3,
      unlocked: false,
      unlockConditions: [['gov-job-9th', 'gov-job-digital']],
      requiredMinStats: {
        theory: 85,
        practice: 75,
        problemSolving: 85,
        creativity: 65,
        communication: 80,
        aiLiteracy: 65,
      },
    },
  ],
  edges: [
    { source: 'gov-kor', target: 'gov-sub-common' },
    { source: 'gov-eng', target: 'gov-sub-common' },
    { source: 'gov-his', target: 'gov-sub-common' },
    { source: 'gov-law', target: 'gov-sub-major' },
    { source: 'gov-admin', target: 'gov-sub-major' },
    { source: 'gov-sub-common', target: 'gov-job-9th' },
    { source: 'gov-sub-major', target: 'gov-job-9th' },
    { source: 'gov-law', target: 'gov-job-9th' },
    { source: 'gov-ai-work', target: 'gov-job-9th' },
    { source: 'gov-excel', target: 'gov-job-digital' },
    { source: 'gov-admin', target: 'gov-job-digital' },
    { source: 'gov-ai-work', target: 'gov-job-digital' },
    { source: 'gov-job-9th', target: 'gov-master-7th' },
    { source: 'gov-job-digital', target: 'gov-master-7th' },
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
  /** Holland RIASEC 3자리 표준 직무 코드 (노션 직업 일치도 공식용) */
  hollandCode: string;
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
    hollandCode: 'SAI',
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
    hollandCode: 'RAE',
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
    hollandCode: 'CSI',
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
    hollandCode: 'IRC',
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
    hollandCode: 'IRA',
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
