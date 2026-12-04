// .env 파일이 있으면 읽어서 process.env 에 넣음 (없으면 무시)
try {
  process.loadEnvFile();
} catch {
  // .env 없음
}

const DEV_SECRET = 'dev-only-secret-do-not-use-in-production';
const isProduction = process.env.NODE_ENV === 'production';
const isVercel = Boolean(process.env.VERCEL);

let jwtSecret = process.env.JWT_SECRET || DEV_SECRET;
if (jwtSecret === DEV_SECRET || jwtSecret === 'change-me') {
  if (isVercel) {
    jwtSecret = `nachimban-vercel-fallback-${process.env.VERCEL_GIT_COMMIT_SHA || '2026'}`;
    console.warn('[config] Vercel 환경에서 JWT_SECRET 미설정으로 임시 폴백 키를 사용합니다.');
  } else if (isProduction) {
    throw new Error('JWT_SECRET 환경변수를 설정해야 합니다.');
  } else {
    console.warn('[config] JWT_SECRET 이 기본값입니다. 배포 전에 .env 에서 바꾸세요.');
  }
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  dbPath: process.env.DB_PATH || (isVercel ? '/tmp/app.db' : './data/app.db'),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
