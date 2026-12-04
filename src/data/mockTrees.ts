import { CareerTree, RiasecScores } from '../types/career';

export const KOREAN_TEACHER_TREE: CareerTree = {
  id: 'korean-teacher',
  mode: 'FIXED',
  title: '국어강사 테크트리',
  nodes: [
    // Tier 0: LEAF
    {
      id: 'kr-lit',
      label: '문학 작품 구조 분석',
      description: '현대시·고전시가·소설의 화자, 시점, 표현 기법을 스스로 도식화하여 해석하는 기초 역량입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 22, creativity: 14, communication: 10 },
      aiGuide: {
        badPrompt: '윤동주의 서시 작품 해석과 출제 포인트 정리해줘.',
        goodPrompt: '내가 윤동주 <서시>의 화자 정서를 "부끄러움에서 다짐으로의 전환"이라고 분석했는데, 1~4행의 시어 대비 관점에서 내가 놓친 해석이나 반론 가능한 지점을 질문 형태로 3가지만 짚어줘.',
        tip: 'AI에게 해석본을 통째로 받으면 수업 중 돌발 질문에 대응할 수 없습니다. 본인이 먼저 작품을 분석한 뒤 AI를 "비평 파트너"로 활용하세요.',
      },
    },
    {
      id: 'kr-grammar',
      label: '현대문법 & 국어규범',
      description: '음운 변동, 품사, 문장 성분의 체계적 원리를 이해하고 예외 사례를 논리적으로 설명할 수 있습니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 25, problemSolving: 18 },
      aiGuide: {
        badPrompt: '음운 변동 4가지 개념 표로 요약해줘.',
        goodPrompt: '학생들이 "국물"의 비음화와 "신라"의 유음화를 자주 헷갈려 해. 두 현상의 조음 위치·방법 차이를 중학생 눈높이 비유로 설명하려는데, 내 설명 초안에 문법적 오류가 있는지 검수해줘.',
        tip: '문법은 암기가 아니라 체계입니다. AI에게 헷갈리는 반례(예외 단어) 퀴즈를 내달라고 요청해 스스로 풀어보세요.',
      },
    },
    {
      id: 'kr-reading',
      label: '비문학 지문 구조화',
      description: '인문·사회·과학·기술 지문의 논지 전개 방식과 문단 간 인과관계를 빠르게 구조도(도식)로 파악합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 18, problemSolving: 24, creativity: 10 },
      aiGuide: {
        badPrompt: '이 경제 비문학 지문 3줄로 요약하고 정답 알려줘.',
        goodPrompt: '이 지문의 2문단과 3문단이 "원인-결과" 관계라고 정리했어. 내가 파악한 논리 구조에서 비약이 있거나, 오답 선지를 만들 때 출제자가 함정을 팔 만한 문장이 어디인지 힌트만 줘.',
        tip: '요약을 AI에 맡기면 독해 근력이 퇴화합니다. 직접 문단별 핵심어를 뽑은 뒤 AI와 구조도를 대조하세요.',
      },
    },
    {
      id: 'kr-board',
      label: '판서 설계 & 발성 트레이닝',
      description: '한눈에 들어오는 칠판 구조화(판서)와 학생의 집중을 이끄는 강약 조절, 시선 처리 실전 훈련입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 26, communication: 28, creativity: 10 },
      aiGuide: {
        badPrompt: '50분 국어 수업 대본 처음부터 끝까지 써줘.',
        goodPrompt: '고1 대상 15분 시범 강의 도입부를 녹음해서 텍스트로 옮겼어. 군더더기 말버릇과 설명이 길어지는 구간을 찾아주고, 학생 참여를 유도할 발문 타이밍 2곳을 제안해줘.',
        tip: '남이 써준 대본을 읽는 강의는 몰입감이 떨어집니다. 실제 말한 스크립트를 피드백받는 용도로 AI를 쓰세요.',
      },
    },
    {
      id: 'kr-exam',
      label: '변형 문항 & 오답 선지 설계',
      description: '기출 패턴을 분석해 매력적인 오답 선지를 직접 제작하고, 학생의 사고 오류를 진단할 수 있습니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 22, problemSolving: 22, creativity: 18 },
      aiGuide: {
        badPrompt: '수능 스타일 국어 객관식 문제 5개 만들어줘.',
        goodPrompt: '내가 만든 비문학 추론 문제의 3번 선지가 너무 쉽게 소거되는 것 같아. 지문의 "한계 조건"을 살짝 비틀어서 학생들이 헷갈릴 만한 오답 설계 방향 2가지만 조언해줘.',
        tip: 'AI가 바로 만든 문제는 복수정답 오류가 많습니다. 출제 의도와 정답 근거는 반드시 강사가 직접 설계해야 합니다.',
      },
    },
    {
      id: 'kr-ai-feedback',
      label: 'AI 기반 맞춤형 학습 첨삭',
      description: '학생별 오답 패턴을 분류하고 AI 도구를 보조 수단으로 활용해 개인화된 복습 과제와 피드백을 설계합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 16, communication: 16, aiLiteracy: 38, creativity: 14 },
      aiGuide: {
        badPrompt: '학생 논술 답안 첨삭해서 점수 매겨줘.',
        goodPrompt: '우리 반 학생이 "인과관계 추론" 유형에서 반복적으로 틀려. 내가 세운 3단계 교정 루브릭을 바탕으로, 학생 스스로 오류를 깨닫게 하는 유도 질문 템플릿을 같이 다듬어줘.',
        tip: 'AI는 채점 대체재가 아니라 피드백 증폭기입니다. 교육적 기준(루브릭)을 교사가 쥐고 있어야 합니다.',
      },
    },

    // Tier 1: COMPOSITE
    {
      id: 'kr-mid-content',
      label: '교과 내용 전문성',
      description: '문학 분석력을 기반으로 문법 또는 비문학 독해 체계를 완성한 교과 전문가 단계입니다.',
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
      description: '판서·전달력을 바탕으로 자체 문항 제작 또는 AI 맞춤형 첨삭 시스템을 운영하는 실무 단계입니다.',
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
      description: '깊이 있는 교과 전문성과 학생을 몰입시키는 강의·평가 설계력을 모두 갖춘 AI 시대 국어 교육 전문가입니다.',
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
      label: 'HTML & 시맨틱 마크업',
      description: '웹 표준, 문서 구조(DOM), 웹 접근성(ARIA)을 고려해 의미 있는 마크업을 작성합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 18, practice: 16, communication: 10 },
      aiGuide: {
        badPrompt: '로그인 페이지 HTML 코드 전체 짜줘.',
        goodPrompt: '내가 작성한 로그인 폼 HTML에서 스크린 리더 사용자가 에러 메시지를 인식하기 어려운 부분이 있는지, 시맨틱 태그와 ARIA 속성 관점에서 개선 포인트만 알려줘.',
        tip: 'div 남발을 AI가 그대로 복제하는 경우가 많습니다. 문서 구조를 직접 설계하고 접근성 검수를 요청하세요.',
      },
    },
    {
      id: 'css',
      label: 'CSS & 반응형 레이아웃',
      description: 'Flexbox, Grid, 반응형 브레이크포인트와 브라우저 렌더링 원리를 이해하고 스타일을 제어합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 20, creativity: 22, problemSolving: 10 },
      aiGuide: {
        badPrompt: '카드 3개 가로 정렬하는 CSS 코드 줘.',
        goodPrompt: 'Flexbox로 카드 레이아웃을 짰는데 모바일 폭에서 오른쪽 여백이 넘쳐(overflow). 원인이 될 만한 CSS 속성 후보 3가지와 DevTools에서 확인하는 방법을 알려줘.',
        tip: 'CSS 코드를 복붙하면 레이아웃이 깨졌을 때 고치지 못합니다. 깨진 원인을 진단하는 질문을 하세요.',
      },
    },
    {
      id: 'js',
      label: 'JavaScript 핵심 원리',
      description: '실행 컨텍스트, 클로저, 이벤트 루프, 비동기(Promise/async-await) 동작 원리를 이해합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 24, problemSolving: 24, practice: 14 },
      aiGuide: {
        badPrompt: '배열 중복 제거하는 자바스크립트 함수 짜줘.',
        goodPrompt: '내가 작성한 비동기 fetch 코드에서 console.log 출력 순서가 예상과 달라. 이벤트 루프의 마이크로태스크 큐 관점에서 실행 순서를 한 줄씩 추적할 수 있게 힌트를 줘.',
        tip: '문법 검색은 빠르지만 실행 원리를 모르면 디버깅 지옥에 빠집니다. 코드 실행 순서를 스스로 예측하고 검증하세요.',
      },
    },
    {
      id: 'react',
      label: 'React 컴포넌트 & 상태 관리',
      description: '단방향 데이터 흐름, 렌더링 최적화, 커스텀 훅 설계를 통해 확장 가능한 UI를 구축합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 26, problemSolving: 18, creativity: 18 },
      aiGuide: {
        badPrompt: '리액트 장바구니 기능 완성 코드 만들어줘.',
        goodPrompt: 'useEffect 안에서 상태를 업데이트했더니 무한 렌더링이 발생해. 코드 수정본을 바로 주지 말고, 의존성 배열과 렌더링 사이클 관점에서 왜 루프가 도는지 설명해줘.',
        tip: 'AI가 짜준 React 코드는 불필요한 useEffect가 많습니다. 상태의 소유권(Single Source of Truth)을 직접 설계하세요.',
      },
    },
    {
      id: 'git',
      label: 'Git 협업 & 코드 리뷰',
      description: '브랜치 전략, 충돌 해결, 명확한 커밋 메시지와 PR 리뷰를 통해 팀과 안정적으로 협업합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 14, communication: 30, problemSolving: 12 },
      aiGuide: {
        badPrompt: '깃 충돌 났는데 해결 명령어 알려줘.',
        goodPrompt: 'feature 브랜치를 main에 rebase 하다가 충돌이 났어. merge와 rebase의 히스토리 차이를 비교해주고, 팀 협업 시 안전하게 복구할 체크리스트를 알려줘.',
        tip: 'Git 명령어를 이해 없이 복붙하면 팀 코드를 날릴 수 있습니다. 커밋 그래프가 어떻게 변하는지 먼저 확인하세요.',
      },
    },
    {
      id: 'api',
      label: 'REST API & 네트워크 기초',
      description: 'HTTP 메서드, 상태 코드, CORS, 인증 토큰 흐름을 이해하고 서버와 안전하게 통신합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 20, practice: 18, problemSolving: 20 },
      aiGuide: {
        badPrompt: 'CORS 에러 해결하는 코드 복붙하게 줘.',
        goodPrompt: '브라우저에서 Preflight(OPTIONS) 요청이 403으로 실패했어. 브라우저 보안 정책(SOP) 관점에서 서버와 클라이언트 중 어디서 어떤 헤더를 확인해야 하는지 알려줘.',
        tip: '에러 메시지만 던지고 해결 코드를 복붙하지 마세요. 네트워크 탭의 요청/응답 헤더를 읽는 습관이 핵심입니다.',
      },
    },
    {
      id: 'ai-debug',
      label: 'AI 페어 프로그래밍 & 검증',
      description: 'AI가 생성한 코드의 보안 취약점, 엣지 케이스, 성능 병목을 비판적으로 검토하고 테스트를 작성합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { aiLiteracy: 42, problemSolving: 18, communication: 16, creativity: 14 },
      aiGuide: {
        badPrompt: '이 코드 버그 고쳐줘.',
        goodPrompt: '내가 작성한 결제 금액 계산 함수야. 경계값(0원, 음수, 부동소수점 오차) 관점에서 이 함수가 깨질 수 있는 실패 테스트 케이스 5가지만 작성해줘.',
        tip: 'AI에게 구현을 맡기기보다 "실패할 반례(Edge Case)"를 찾게 하면 실력과 코드 품질이 동시에 올라갑니다.',
      },
    },

    // Tier 1: COMPOSITE
    {
      id: 'web-mid-ui',
      label: '프론트엔드 UI 아키텍처',
      description: 'HTML+React 조합 또는 HTML+CSS+JS 기본기 3종을 완성해 인터랙티브 웹 UI를 구현할 수 있습니다.',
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
      description: 'API 통신을 기반으로 Git 팀 협업 또는 AI 기반 코드 검증 역량을 갖춘 실전 개발 단계입니다.',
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
      description: '탄탄한 웹 기본기와 AI 검증 능력을 결합해 실제 프로덕트를 end-to-end로 구현할 수 있는 개발자입니다.',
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
        aiLiteracy: 70,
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
      label: 'HTML / CSS / JS 기초',
      description: '브라우저 화면을 구성하고 사용자 이벤트에 반응하는 웹의 3대 핵심 기술을 익힙니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 22, creativity: 20, theory: 14 },
      aiGuide: {
        badPrompt: '포트폴리오 웹사이트 코드 다 짜줘.',
        goodPrompt: '내 포트폴리오 헤더를 반응형으로 만들려는데, 시맨틱 구조와 CSS Grid 설계 초안을 봐주고 유지보수가 어려운 부분을 지적해줘.',
        tip: '작은 UI 컴포넌트 하나라도 직접 처음부터 만들어봐야 브라우저 동작이 보입니다.',
      },
    },
    {
      id: 'exp-python',
      label: 'Python 프로그래밍 기초',
      description: '자료형, 함수, 모듈화와 파일/데이터 처리를 간결한 파이썬 코드로 작성합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 18, practice: 20, problemSolving: 18 },
      aiGuide: {
        badPrompt: 'CSV 파일 읽어서 평균 구하는 파이썬 코드 짜줘.',
        goodPrompt: '내가 짠 CSV 파싱 함수가 대용량 파일에서 메모리를 너무 많이 써. 제너레이터(yield) 개념을 적용하려면 어떤 관점으로 리팩토링해야 할지 단계별 질문으로 유도해줘.',
        tip: '파이썬은 AI가 가장 잘 짜주는 언어이기에 더욱 직접 손으로 디버깅해보는 훈련이 중요합니다.',
      },
    },
    {
      id: 'exp-sql',
      label: 'SQL & 관계형 데이터베이스',
      description: '테이블 정규화, JOIN, GROUP BY 집계 쿼리를 통해 데이터를 정확하게 조회·설계합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 22, problemSolving: 22, practice: 16 },
      aiGuide: {
        badPrompt: '월별 매출 상위 5개 상품 뽑는 SQL 짜줘.',
        goodPrompt: '주문 테이블과 상품 테이블을 LEFT JOIN 했는데 행 수가 예상보다 뻥튀기됐어. 카디널리티(1:N 관계) 관점에서 왜 중복이 생겼는지 원리를 설명해줘.',
        tip: 'AI가 짠 쿼리가 문법은 맞아도 비즈니스 숫자가 틀리는 경우가 많습니다. JOIN 결과 행 수를 항상 검증하세요.',
      },
    },
    {
      id: 'exp-algo',
      label: '자료구조 & 문제 해결',
      description: '배열, 해시맵, 트리, 탐색 알고리즘의 시간복잡도를 분석하고 최적의 자료구조를 선택합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 24, problemSolving: 30 },
      aiGuide: {
        badPrompt: '이 백준 문제 정답 코드 알려줘.',
        goodPrompt: '이 문제를 이중 반복문 O(N^2)으로 풀었는데 시간 초과가 나. 정답 코드는 숨기고, 해시맵이나 투 포인터 중 어떤 자료구조로 접근하면 좋을지 힌트 1줄만 줘.',
        tip: '정답 코드를 바로 보면 사고력이 전혀 늘지 않습니다. 1단계 힌트만 요청하는 습관을 들이세요.',
      },
    },
    {
      id: 'exp-stats',
      label: '통계 기초 & 데이터 전처리',
      description: '결측치 처리, 분포 해석, 가설 검정을 통해 데이터에서 왜곡 없는 인사이트를 도출합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 22, problemSolving: 18, communication: 16 },
      aiGuide: {
        badPrompt: '이 데이터 분석해서 보고서 써줘.',
        goodPrompt: '이탈률 데이터에서 평균값만 보고 결론을 내렸는데, 이상치(Outlier) 때문에 해석이 왜곡될 가능성이 있는지 확인하려면 어떤 시각화 지표를 추가로 봐야 할까?',
        tip: '데이터 분석의 본질은 "올바른 질문"입니다. AI에게 가설의 허점을 반박해달라고 요청하세요.',
      },
    },
    {
      id: 'exp-linux',
      label: 'Linux & 서버/배포 기초',
      description: '터미널 명령어, 프로세스/포트 관리, 환경변수와 기본 클라우드 배포 흐름을 이해합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 22, problemSolving: 16, theory: 14 },
      aiGuide: {
        badPrompt: '도커 파일이랑 배포 스크립트 만들어줘.',
        goodPrompt: '서버 배포 후 502 Bad Gateway가 떴어. Nginx와 백엔드 앱 프로세스 사이에서 로그를 추적하는 진단 순서를 체크리스트로 알려줘.',
        tip: '인프라 설정을 모른 채 복붙하면 장애 시 복구가 불가능합니다. 로그 읽는 순서부터 익히세요.',
      },
    },
    {
      id: 'exp-ai-api',
      label: 'AI API 연동 & 프롬프트 설계',
      description: 'LLM Structured Output, 평가 지표 설계, 환각(Hallucination) 검증 파이프라인을 구축합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { aiLiteracy: 42, creativity: 24, communication: 16, practice: 14 },
      aiGuide: {
        badPrompt: '챗봇 프롬프트 좋게 고쳐줘.',
        goodPrompt: 'JSON 스키마로 응답을 받는 프롬프트를 짰는데 가끔 없는 키를 만들어내. 제약 조건을 명확히 하고 출력 검증 로직을 분리하는 설계 패턴을 비교해줘.',
        tip: 'AI를 쓰는 개발자를 넘어, AI의 출력을 통제하고 검증하는 엔지니어링 감각을 키우세요.',
      },
    },

    // Tier 1: COMPOSITE
    {
      id: 'exp-mid-ui',
      label: '인터랙티브 웹 구현',
      description: '웹 기초에 알고리즘 사고력 또는 AI API 연동을 더해 동작하는 화면을 만듭니다.',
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
      description: 'SQL 데이터베이스를 중심으로 Python 서버 또는 Linux 운영 환경을 다룹니다.',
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
      description: '통계적 사고와 Python 또는 SQL을 결합해 데이터에서 근거 있는 결론을 뽑아냅니다.',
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
      description: '사용자 경험과 화면 인터랙션을 책임지며 웹 서비스를 직관적으로 구현하는 직무입니다.',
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
      description: '안정적인 API 서버, 데이터베이스 아키텍처, 트래픽 처리를 설계하는 직무입니다.',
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
      description: '비즈니스 지표를 정의하고 SQL·통계 분석을 통해 의사결정의 근거를 제시하는 직무입니다.',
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
      description: '웹 또는 데이터 역량에 AI API 설계력을 결합해 빠르게 AI 프로덕트를 기획·구현하는 직무입니다.',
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
      label: '기초 칼질 & 식재료 손질',
      description: '채썰기, 돌려깎기, 육류·어패류 전처리를 일정한 규격과 안전 수칙에 맞춰 수행합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 30, problemSolving: 12, theory: 10 },
      aiGuide: {
        badPrompt: '한식 칼질 잘하는 법 알려줘.',
        goodPrompt: '무 채썰기를 할 때 두께가 자꾸 불규칙해져. 손가락 자세(고양이 손)와 칼날 각도 관점에서 스스로 점검할 수 있는 자가 체크리스트 4가지를 만들어줘.',
        tip: '요리는 손 감각이 핵심입니다. AI에게 레시피만 묻지 말고, 내 실수 원인을 교정하는 체크리스트를 요청하세요.',
      },
    },
    {
      id: 'chef-sauce',
      label: '장류 & 기본 양념 배합 원리',
      description: '간장·된장·고추장의 발효 특성과 단짠·감칠맛 균형을 원리적으로 이해해 맛을 조절합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 24, creativity: 20, practice: 16 },
      aiGuide: {
        badPrompt: '제육볶음 황금 레시피 알려줘.',
        goodPrompt: '고추장 베이스 볶음 요리가 텁텁하고 짠맛만 강하게 나왔어. 간장·물엿·산미 재료의 비율 관점에서 텁텁함을 줄이는 조정 원리를 설명해줘.',
        tip: '황금 레시피 복붙은 재료 상태가 바뀌면 실패합니다. 맛의 균형이 무너졌을 때 복구하는 원리를 익히세요.',
      },
    },
    {
      id: 'chef-heat',
      label: '불 조절 & 조리법 마스터',
      description: '볶음, 조림, 찜, 구이의 열전달 원리와 식재료별 수분 손실 타이밍을 제어합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { practice: 26, problemSolving: 22, theory: 14 },
      aiGuide: {
        badPrompt: '갈비찜 맛있게 끓이는 시간 알려줘.',
        goodPrompt: '소갈비찜 고기가 겉은 짰는데 속은 질겨. Maillard 반응과 콜라겐 연화 온도 관점에서 초벌과 약불 조림 단계의 순서를 어떻게 바꿔야 할지 분석해줘.',
        tip: '시간(분)이 아니라 식재료의 상태 변화(온도, 색, 수분)를 읽는 눈을 길러야 합니다.',
      },
    },
    {
      id: 'chef-hygiene',
      label: '위생 관리 & 주방 동선 설계',
      description: '식중독 예방, 교차오염 방지, 피크 타임 주방 동선 및 재료 로스율(원가)을 관리합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 20, problemSolving: 20, communication: 20 },
      aiGuide: {
        badPrompt: '식당 위생 수칙 정리해줘.',
        goodPrompt: '15평 소형 한식당에서 점심 피크타임에 생고기 손질과 반찬 세팅이 겹쳐. 교차오염을 막으면서 동선을 단축할 작업 구역 분리 아이디어를 3가지 제안해줘.',
        tip: '프로 주방은 맛만큼 위생과 속도가 생명입니다. 실제 주방 제약 조건을 넣어 시뮬레이션하세요.',
      },
    },
    {
      id: 'chef-ai-menu',
      label: 'AI 원가 분석 & 메뉴 개발',
      description: '계절 식재료 시세, 원가율 계산, 고객 리뷰 키워드를 AI로 분석해 신메뉴와 플레이팅을 기획합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { aiLiteracy: 38, creativity: 28, communication: 18 },
      aiGuide: {
        badPrompt: '요즘 유행하는 한식 신메뉴 추천해줘.',
        goodPrompt: '우리 매장 주력 메뉴가 된장찌개고 주 고객층이 2030 직장인이야. 기존 식재료(두부, 차돌, 애호박)를 재활용해 로스율을 줄이면서 객단가를 높일 사이드 메뉴 콘셉트를 같이 브레인스토밍하자.',
        tip: 'AI에게 뜬구름 잡는 유행 메뉴를 묻기보다, 내 주방의 재고·원가·고객 데이터를 기반으로 질문하세요.',
      },
    },

    // Tier 1
    {
      id: 'chef-mid-basic',
      label: '한식 조리 핵심 기술',
      description: '정확한 식재료 손질을 바탕으로 양념 배합 또는 열 제어를 자유자재로 다루는 숙련 조리 단계입니다.',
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
      label: '프로 주방 운영 & 기획',
      description: '위생·원가 관리와 AI 기반 메뉴 기획을 결합해 지속 가능한 한식 매장을 운영할 수 있습니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['chef-hygiene', 'chef-ai-menu']],
    },

    // Tier 2
    {
      id: 'chef-job-master',
      label: '프로 한식 요리사',
      description: '탄탄한 전통 조리 기본기와 데이터 기반 메뉴·원가 기획력을 겸비한 현대적 한식 셰프입니다.',
      type: 'COMPOSITE',
      tier: 2,
      unlocked: false,
      unlockConditions: [['chef-mid-basic', 'chef-mid-kitchen']],
      requiredMinStats: {
        theory: 65,
        practice: 85,
        problemSolving: 70,
        creativity: 75,
        communication: 60,
        aiLiteracy: 55,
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
      label: '공통과목(국어·영어) 기출 분석',
      description: '출제 기조 변화(추론형 독해·실용 영어)에 맞춰 시간 내 정확하게 문제를 풀어내는 기초 실력입니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 22, problemSolving: 20, practice: 14 },
      aiGuide: {
        badPrompt: '공무원 영어 빈출 단어 100개 정리해줘.',
        goodPrompt: '내가 자꾸 틀리는 공무원 영어 빈칸 추론 문제야. 정답을 바로 알려주지 말고, 문맥상 논리적 단서가 되는 연결어와 핵심 키워드만 짚어줘.',
        tip: '단순 암기장 생성보다 내가 틀린 사고 과정을 교정하는 데 AI를 활용하세요.',
      },
    },
    {
      id: 'gov-law',
      label: '행정법총론 판례 체계화',
      description: '행정행위의 효력, 취소소송 요건 등 핵심 법리와 최신 대법원 판례의 결론·이유를 구조화합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 28, problemSolving: 22 },
      aiGuide: {
        badPrompt: '행정법 처분성 인정 판례 목록 뽑아줘.',
        goodPrompt: '행정지도와 거부처분의 처분성 판단 기준이 헷갈려. 두 개념을 구분하는 핵심 법리 2가지를 비교해주고, OX 퀴즈 3문제를 내줘.',
        tip: '법학 과목은 AI 환각(가짜 판례)이 치명적입니다. 반드시 공식 기출 지문을 넣고 개념 비교·퀴즈 용도로만 쓰세요.',
      },
    },
    {
      id: 'gov-admin',
      label: '행정학 & 정책 과정 이해',
      description: '조직론, 인사·재무행정, 정책 결정 모형을 실제 공공 행정 사례와 연결해 이해합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { theory: 24, communication: 14, problemSolving: 14 },
      aiGuide: {
        badPrompt: '신공공관리론(NPM) 특징 요약해줘.',
        goodPrompt: '신공공관리론과 뉴거버넌스의 차이를 내가 표로 정리해봤어. "정부의 역할"과 "시민의 위치" 관점에서 내가 잘못 이해한 부분이 있는지 검수해줘.',
        tip: '직접 비교표를 작성해본 뒤 AI에게 오류를 찾게 하면 기억 정착률이 배로 높아집니다.',
      },
    },
    {
      id: 'gov-interview',
      label: '공직가치 & 상황형 면접 대비',
      description: '공정성·책임성·청렴성 등 공직가치를 바탕으로 민원 갈등 상황 해결 방안을 논리적으로 발표합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { communication: 32, creativity: 18, problemSolving: 18 },
      aiGuide: {
        badPrompt: '공무원 면접 모범 답안 써줘.',
        goodPrompt: '악성 민원 대응 질문에 대해 내가 준비한 답변이야. 면접관 입장에서 날카로운 꼬리질문 3개를 던져주고, 내 답변에서 공직가치가 약한 부분을 지적해줘.',
        tip: '외운 모범 답안은 압박 꼬리질문에서 바로 무너집니다. AI를 압박 면접관 역할로 설정해 연습하세요.',
      },
    },
    {
      id: 'gov-ai-work',
      label: 'AI 공공문서 & 민원 데이터 활용',
      description: '보안 수칙을 준수하며 공문서 초안 구조화, 정책 자료 요약, 민원 통계 정리에 AI를 안전하게 활용합니다.',
      type: 'LEAF',
      tier: 0,
      checked: false,
      statsWeight: { aiLiteracy: 38, practice: 22, communication: 16, creativity: 14 },
      aiGuide: {
        badPrompt: '주민 민원 내용 그대로 넣고 회신 공문 써줘.',
        goodPrompt: '개인정보를 모두 비식별화한 가상 민원 사례야. 관련 법령 근거와 처리 절차를 시민이 이해하기 쉽게 구조화하는 공문서 목차 템플릿을 제안해줘.',
        tip: '공공 분야에서는 개인정보·내부 자료 유출 금지가 최우선입니다. 비식별화된 구조 설계에만 AI를 쓰세요.',
      },
    },

    // Tier 1
    {
      id: 'gov-mid-exam',
      label: '필기 합격 실력 완성',
      description: '공통과목 기본기와 행정법 또는 행정학 전공 체계를 확립한 필기 돌파 단계입니다.',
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
      label: '공직 소통 & 디지털 행정',
      description: '공직가치 면접 대응력과 보안 중심의 AI 행정 활용 능력을 갖춘 실무 준비 단계입니다.',
      type: 'COMPOSITE',
      tier: 1,
      unlocked: false,
      unlockConditions: [['gov-interview', 'gov-ai-work']],
    },

    // Tier 2
    {
      id: 'gov-job-9th',
      label: '9급 일반행정 공무원',
      description: '법령·정책에 대한 탄탄한 이해와 시민 중심 소통력, 디지털 행정 역량을 갖춘 공직자입니다.',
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
        aiLiteracy: 60,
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
    summary: '교과 분석력과 몰입감 있는 강의·첨삭 설계를 결합한 교육 전문가',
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
    summary: '탄탄한 손기술·양념 원리와 주방 운영·메뉴 기획력을 갖춘 셰프',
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
    summary: '법령·행정 체계와 시민 소통, 안전한 AI 행정 실무 역량을 갖춘 공직자',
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
    summary: '웹 기본기와 React·API 협업, AI 검증 역량을 갖춘 프로덕트 개발자',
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
    summary: '단일 목표 없이 보유 스킬 조합에 따라 도달 가능한 IT 직무를 동적 탐색',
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
  if (normalized.includes('요리') || normalized.includes('한식') || normalized.includes('셰프')) {
    return KOREAN_CHEF_TREE;
  }
  if (normalized.includes('공무원') || normalized.includes('9급') || normalized.includes('행정')) {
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
