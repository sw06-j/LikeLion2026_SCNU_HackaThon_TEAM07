# RIASEC 설문 API

프론트엔드에서 RIASEC 설문 문항을 받아 표시하고, 48개 응답을 백엔드에 제출한 뒤 홀랜드 코드·유형 수치·추천 직업을 받는 API 명세입니다.

## 인증

설문 조회와 제출에는 JWT가 필요합니다.

```http
Authorization: Bearer <JWT>
```

## 1. 설문 문항 조회

```http
GET /api/riasec/questions
```

### 헤더

```http
Authorization: Bearer <JWT>
```

### 응답 예시

```json
{
  "instruction": "아래 활동을 직업으로 한다고 상상해 보세요. 할 줄 아는지는 생각하지 말고, 얼마나 하고 싶은지만 답해 주세요.",
  "source": "본 흥미검사 문항은 Armstrong, Allison & Rounds(2008)의 공개 도메인 RIASEC 척도를 번역·수정한 것입니다.",
  "questions": [
    {
      "id": 1,
      "code": "R1",
      "step": 1,
      "type": "R",
      "prompt": "출하 전 부품의 품질을 검사한다",
      "options": [
        { "label": "전혀 하고 싶지 않다", "score": 1 },
        { "label": "별로 하고 싶지 않다", "score": 2 },
        { "label": "보통이다", "score": 3 },
        { "label": " 조금 하고 싶다", "score": 4 },
        { "label": "매우 하고 싶다", "score": 5 }
      ]
    }
  ]
}
```

문항은 총 48개이며 화면에서는 6문항씩 8페이지로 표시할 수 있습니다.

## 2. 설문 제출 및 채점

```http
POST /api/riasec/submit
```

### 헤더

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

### 요청 본문

모든 문항에 대해 중복 없이 48개를 제출해야 합니다.

```json
{
  "answers": [
    { "questionId": 1, "score": 5 },
    { "questionId": 2, "score": 3 },
    { "questionId": 3, "score": 4 }
  ]
}
```

프론트 구현 예시:

```ts
const response = await fetch('/api/riasec/submit', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    answers: questions.map((question) => ({
      questionId: question.id,
      score: answers[question.id],
    })),
  }),
});
```

점수는 다음 범위로 제한됩니다.

- 문항 점수: 1~5
- 유형 점수: 8~40
- 응답 문항 수: 48개

## 3. 채점 결과 응답

### 성공 응답

```json
{
  "sessionId": "검사 세션 UUID",
  "hollandCode": "IAR",
  "scores": {
    "R": 24,
    "I": 35,
    "A": 31,
    "S": 27,
    "E": 22,
    "C": 20
  },
  "topDescriptions": [
    {
      "type": "I",
      "rank": 1,
      "name": "탐구형",
      "keywords": "논리적, 호기심, 분석적, 독립적",
      "likes": "원리를 파고들고 자료를 분석해 답을 찾는 일",
      "careers": "연구원, 데이터 과학자, 소프트웨어 엔지니어",
      "aiPoint": "AI가 조사·분석 속도를 높여 주는 증강형 영역입니다."
    }
  ],
  "recommendations": [
    {
      "id": "data-scientist",
      "name": "데이터 과학자",
      "hollandCode": "ICA",
      "aiImpact": "증강형",
      "requiredSkills": "데이터 분석, 통계, 검증",
      "matchRate": 93
    }
  ],
  "warning": null,
  "source": "본 흥미검사 문항은 Armstrong, Allison & Rounds(2008)의 공개 도메인 RIASEC 척도를 번역·수정한 것입니다."
}
```

프론트 사용 방식:

- `scores`: 육각형 레이더 차트의 R/I/A/S/E/C 축 수치
- `hollandCode`: 홀랜드 유형 코드
- `topDescriptions`: 상위 유형 설명
- `recommendations`: 직업 추천 및 일치도
- `warning`: 흥미가 뚜렷하지 않거나 전반적 흥미가 낮을 때 표시할 안내
- `source`: 결과 화면에 표시할 출처 문구

## 4. 최신 검사 결과 조회

```http
GET /api/riasec/profile
```

### 헤더

```http
Authorization: Bearer <JWT>
```

검사 완료 전 응답:

```json
{
  "completed": false,
  "profile": null
}
```

검사 완료 후 응답:

```json
{
  "completed": true,
  "profile": {
    "sessionId": "검사 세션 UUID",
    "hollandCode": "IAR",
    "scores": {
      "R": 24,
      "I": 35,
      "A": 31,
      "S": 27,
      "E": 22,
      "C": 20
    },
    "recommendations": [],
    "warning": null,
    "completedAt": "2026-12-04T12:00:00Z"
  }
}
```

## 에러 응답

```json
{
  "code": "VALIDATION_ERROR",
  "message": "48개 문항을 모두 답해야 채점할 수 있습니다."
}
```

주요 에러:

| 상태 코드 | code | 설명 |
|---|---|---|
| 400 | VALIDATION_ERROR | 응답 수 부족 또는 점수 형식 오류 |
| 401 | UNAUTHORIZED | 로그인 토큰 없음 또는 만료 |
| 404 | NOT_FOUND | 존재하지 않는 API |
| 500 | INTERNAL_ERROR | 서버 내부 오류 |
