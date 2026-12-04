# 백엔드 (로그인 / 회원가입 API)

Express + TypeScript 서버입니다. DB는 Node 내장 SQLite(`node:sqlite`)를 써서 따로 설치할 DB가 없습니다.

## 실행

Node **22.13 이상**이 필요합니다 (`node -v` 로 확인).

```bash
cd server
npm install
cp .env.example .env   # 처음 한 번 (Windows: copy .env.example .env)
npm run dev            # http://localhost:4000
```

프론트(`npm run dev`, 5173번)에서는 `fetch('/api/...')` 로 부르면 됩니다. `vite.config.ts` 의 프록시가 4000번 서버로 넘겨줍니다.

| 명령 | 내용 |
| --- | --- |
| `npm run dev` | 서버 실행 (파일 저장하면 자동 재시작) |
| `npm test` | API 테스트 실행 |
| `npm run typecheck` | 타입 검사 |

DB 파일은 `server/data/app.db` 에 만들어지고 git에는 올라가지 않습니다. 초기화하려면 `data` 폴더를 지우면 됩니다.

## 인증 방식

- 로그인/회원가입에 성공하면 `token`(JWT)을 돌려줍니다. 기본 유효기간은 7일입니다.
- 프론트는 토큰을 저장해 두었다가 로그인이 필요한 요청에 헤더로 붙입니다.
  `Authorization: Bearer <token>`
- 비밀번호는 scrypt 로 해시해서 저장합니다 (원문 저장 안 함).
- 비밀번호를 바꾸거나 로그아웃하면 그 계정에 발급된 기존 토큰은 모두 무효가 됩니다.

## 입력 규칙

| 항목 | 규칙 |
| --- | --- |
| 아이디 `username` | 영문·숫자·밑줄(_) 4~20자. 대소문자 구분 없음 (소문자로 저장) |
| 비밀번호 `password` | 8~64자, 영문과 숫자 각각 1개 이상 |
| 닉네임 `nickname` | 2~20자 |

## API

에러는 모두 `{ "code": "...", "message": "..." }` 형태입니다. `message` 는 화면에 그대로 띄워도 되는 한국어 문장입니다.

### `GET /api/auth/check-username?username=abcd` — 아이디 중복 확인

```json
200 { "username": "abcd", "available": true }
```

### `POST /api/auth/signup` — 회원가입

```json
요청 { "username": "abcd", "password": "pass1234", "nickname": "태환" }
201  { "token": "eyJ...", "user": { "id": 1, "username": "abcd", "nickname": "태환", "createdAt": "2026-12-04T04:49:55Z" } }
```

가입하면 바로 로그인된 상태로 토큰을 줍니다.

### `POST /api/auth/login` — 로그인

```json
요청 { "username": "abcd", "password": "pass1234" }
200  { "token": "eyJ...", "user": { ... } }
```

### `GET /api/auth/me` — 내 정보 🔒

```json
200 { "user": { ... } }
```

앱을 새로 열었을 때 저장된 토큰이 아직 유효한지 확인하는 용도로 쓰면 됩니다. 401이면 토큰을 지우고 로그인 화면으로 보내면 됩니다.

### `POST /api/auth/logout` — 로그아웃 🔒

`204` (본문 없음). 프론트에서도 저장한 토큰을 지워야 합니다.

### `PATCH /api/auth/password` — 비밀번호 변경 🔒

```json
요청 { "currentPassword": "pass1234", "newPassword": "newpass99" }
200  { "token": "eyJ...(새 토큰)", "user": { ... } }
```

기존 토큰은 막히므로 응답의 새 토큰으로 바꿔 저장해야 합니다.

### `DELETE /api/auth/me` — 회원 탈퇴 🔒

```json
요청 { "password": "pass1234" }
204 (본문 없음)
```

🔒 = `Authorization: Bearer <token>` 헤더 필요

### 에러 코드

| 상태 | code | 언제 |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | 입력값이 비었거나 규칙에 안 맞음 |
| 400 | `INVALID_JSON` | 요청 본문이 JSON이 아님 |
| 400 | `WRONG_PASSWORD` | 비밀번호 변경/탈퇴 때 현재 비밀번호가 틀림 |
| 401 | `INVALID_CREDENTIALS` | 로그인 실패 (아이디 또는 비밀번호 틀림) |
| 401 | `UNAUTHORIZED` | 토큰 없음 / 만료 / 무효 |
| 409 | `USERNAME_TAKEN` | 이미 있는 아이디로 가입 |
| 404 | `NOT_FOUND` | 없는 API |

## 프론트에서 부르는 예시

```ts
const res = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});
const data = await res.json();
if (!res.ok) {
  alert(data.message);
} else {
  localStorage.setItem('token', data.token);
}

// 로그인이 필요한 요청
await fetch('/api/auth/me', {
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});
```

## 폴더 구조

```
server/
├─ src/
│  ├─ index.ts          서버 시작
│  ├─ app.ts            Express 설정, 라우터 연결
│  ├─ config.ts         환경변수 (.env)
│  ├─ db.ts             SQLite 연결, users 테이블, 쿼리
│  ├─ errors.ts         에러 응답 형식
│  └─ auth/
│     ├─ routes.ts      /api/auth/* 엔드포인트
│     ├─ middleware.ts  토큰 검사 (requireAuth)
│     ├─ password.ts    비밀번호 해시/검증
│     ├─ token.ts       JWT 발급/검증
│     └─ validate.ts    입력값 검사
└─ test/auth.test.ts    API 테스트
```

## 배포할 때

- `.env` 의 `JWT_SECRET` 을 긴 랜덤 문자열로 꼭 바꾸세요. `NODE_ENV=production` 인데 기본값이면 서버가 시작되지 않습니다.
- 프론트 주소가 다르면 `CLIENT_ORIGIN` 에 넣으세요 (여러 개면 쉼표로 구분).

### Railway (백엔드)

SQLite 파일을 계속 보관해야 해서 Vercel이 아니라 볼륨을 붙일 수 있는 Railway에 올립니다.

1. 레포 연결 → **Root Directory = `server`**, 브랜치 = `main`
2. Start 명령은 `npm start` (= `node src/index.ts`, Node 22.18 이상의 기본 TS 실행 기능 사용, 빌드 단계 없음)
3. **볼륨 추가**, 마운트 경로 `/data`
4. 환경변수

| 이름 | 값 |
| --- | --- |
| `NODE_ENV` | `production` |
| `JWT_SECRET` | 긴 랜덤 문자열 |
| `DB_PATH` | `/data/app.db` (볼륨 안에 둬야 재배포해도 데이터가 남음) |
| `CLIENT_ORIGIN` | `https://<프론트>.vercel.app` |

`PORT` 는 Railway가 자동으로 넣어 주니 설정하지 않습니다.

### Vercel (프론트)

- Root Directory는 레포 루트(`.`) 그대로 둡니다.
- 루트의 `vercel.json` 에서 `YOUR-BACKEND.up.railway.app` 을 실제 Railway 주소로 바꾸세요. 배포된 프론트의 `/api/*` 요청을 Railway로 넘겨 주므로 프론트 코드의 `fetch('/api/...')` 는 그대로 쓰면 됩니다.

### 문항 수정

문항은 서버가 켜질 때 `src/riasec.ts` 기준으로 `code` 별로 갱신됩니다. 문구를 고치고 재배포하면 기존 응답·결과는 그대로 두고 문항만 바뀝니다.
