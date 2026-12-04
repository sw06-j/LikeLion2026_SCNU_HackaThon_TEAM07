import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type Db = DatabaseSync;

export interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  nickname: string;
  token_version: number;
  created_at: string;
}

/** path 에 SQLite 파일을 열고 테이블을 만든다. ':memory:' 를 주면 메모리 DB (테스트용) */
export function openDb(path: string): Db {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true });
  }
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT    NOT NULL UNIQUE,
      password_hash TEXT    NOT NULL,
      nickname      TEXT    NOT NULL,
      token_version INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    );
  `);
  return db;
}

export function createUserRepo(db: Db) {
  const findById = db.prepare('SELECT * FROM users WHERE id = ?');
  const findByUsername = db.prepare('SELECT * FROM users WHERE username = ?');
  const insert = db.prepare(
    'INSERT INTO users (username, password_hash, nickname) VALUES (?, ?, ?)',
  );
  const updatePassword = db.prepare(
    'UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?',
  );
  const bumpTokenVersion = db.prepare(
    'UPDATE users SET token_version = token_version + 1 WHERE id = ?',
  );
  const remove = db.prepare('DELETE FROM users WHERE id = ?');

  return {
    findById: (id: number) => findById.get(id) as UserRow | undefined,
    findByUsername: (username: string) =>
      findByUsername.get(username) as UserRow | undefined,
    create(username: string, passwordHash: string, nickname: string): UserRow {
      const { lastInsertRowid } = insert.run(username, passwordHash, nickname);
      return findById.get(lastInsertRowid) as unknown as UserRow;
    },
    /** 비밀번호를 바꾸고 기존 토큰을 모두 무효화 */
    updatePassword: (id: number, passwordHash: string) => {
      updatePassword.run(passwordHash, id);
    },
    /** 이 사용자의 기존 토큰을 모두 무효화 */
    revokeTokens: (id: number) => {
      bumpTokenVersion.run(id);
    },
    delete: (id: number) => {
      remove.run(id);
    },
  };
}

export type UserRepo = ReturnType<typeof createUserRepo>;
