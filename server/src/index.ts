import { createApp } from './app.ts';
import { config } from './config.ts';
import { openDb } from './db.ts';

const db = openDb(config.dbPath);

createApp(db).listen(config.port, () => {
  console.log(`API 서버 실행 중: http://localhost:${config.port}`);
});
