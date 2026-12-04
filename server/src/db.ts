import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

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
  const req = createRequire(import.meta.url);
  const { DatabaseSync: SqliteDatabaseSync } = req('node:sqlite') as typeof import('node:sqlite');
  const db = new SqliteDatabaseSync(path);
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

    -- LLM으로 생성된 직업 테크트리 공유 캐시 (동일 직무 재요청 시 토큰 0 소모)
    CREATE TABLE IF NOT EXISTS career_trees (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      query_key  TEXT    NOT NULL UNIQUE,
      mode       TEXT    NOT NULL,
      title      TEXT    NOT NULL,
      tree_json  TEXT    NOT NULL,
      created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    );

    -- 사용자별 전역 해금 스킬 고유번호 (전직 시 다른 직업 테크트리에도 자동 점등)
    CREATE TABLE IF NOT EXISTS user_skills (
      user_id     INTEGER NOT NULL,
      skill_id    TEXT    NOT NULL,
      unlocked_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      PRIMARY KEY (user_id, skill_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 사용자별 해금된 칭호/전문가 직무 기록
    CREATE TABLE IF NOT EXISTS user_titles (
      user_id     INTEGER NOT NULL,
      title_id    TEXT    NOT NULL,
      title_label TEXT    NOT NULL,
      unlocked_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      PRIMARY KEY (user_id, title_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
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

export interface CachedTreeRow {
  id: number;
  query_key: string;
  mode: string;
  title: string;
  tree_json: string;
  created_at: string;
}

export function normalizeQueryKey(raw: string, mode?: string): string {
  const base = raw.trim().toLowerCase().replace(/\s+/g, '');
  return mode && mode !== 'AUTO' ? `${base}::${mode.toUpperCase()}` : base;
}

export function createTreeCacheRepo(db: Db) {
  const findByKey = db.prepare('SELECT * FROM career_trees WHERE query_key = ?');
  const findByPrefix = db.prepare(
    'SELECT * FROM career_trees WHERE query_key LIKE ? ORDER BY id DESC LIMIT 1'
  );
  const listAll = db.prepare(
    'SELECT id, query_key, mode, title, created_at FROM career_trees ORDER BY id DESC LIMIT 50'
  );
  const upsert = db.prepare(`
    INSERT INTO career_trees (query_key, mode, title, tree_json)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(query_key) DO UPDATE SET
      mode = excluded.mode,
      title = excluded.title,
      tree_json = excluded.tree_json
  `);

  return {
    find(query: string, mode?: string): CachedTreeRow | undefined {
      const exactKey = normalizeQueryKey(query, mode);
      const exact = findByKey.get(exactKey) as CachedTreeRow | undefined;
      if (exact) return exact;
      const baseKey = normalizeQueryKey(query);
      const byBase = findByKey.get(baseKey) as CachedTreeRow | undefined;
      if (byBase) return byBase;
      return findByPrefix.get(`${baseKey}::%`) as CachedTreeRow | undefined;
    },
    save(query: string, mode: string, title: string, treeJson: string): void {
      const key = normalizeQueryKey(query, mode);
      upsert.run(key, mode, title, treeJson);
    },
    list() {
      return listAll.all() as Omit<CachedTreeRow, 'tree_json'>[];
    },
  };
}

export type TreeCacheRepo = ReturnType<typeof createTreeCacheRepo>;

export interface UserTitleRecord {
  id: string;
  label: string;
  unlockedAt: string;
}

export function createProgressRepo(db: Db) {
  const getSkills = db.prepare(
    'SELECT skill_id FROM user_skills WHERE user_id = ? ORDER BY unlocked_at ASC'
  );
  const getTitles = db.prepare(
    'SELECT title_id, title_label, unlocked_at FROM user_titles WHERE user_id = ? ORDER BY unlocked_at ASC'
  );
  const clearSkills = db.prepare('DELETE FROM user_skills WHERE user_id = ?');
  const insertSkill = db.prepare(
    'INSERT OR IGNORE INTO user_skills (user_id, skill_id) VALUES (?, ?)'
  );
  const insertTitle = db.prepare(`
    INSERT INTO user_titles (user_id, title_id, title_label)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, title_id) DO UPDATE SET title_label = excluded.title_label
  `);

  return {
    getProgress(userId: number): {
      unlockedSkillIds: string[];
      unlockedTitles: UserTitleRecord[];
    } {
      const skillRows = getSkills.all(userId) as { skill_id: string }[];
      const titleRows = getTitles.all(userId) as {
        title_id: string;
        title_label: string;
        unlocked_at: string;
      }[];
      return {
        unlockedSkillIds: skillRows.map((r) => r.skill_id),
        unlockedTitles: titleRows.map((r) => ({
          id: r.title_id,
          label: r.title_label,
          unlockedAt: r.unlocked_at,
        })),
      };
    },
    syncProgress(
      userId: number,
      skillIds: string[],
      titles: { id: string; label: string }[]
    ) {
      db.exec('BEGIN');
      try {
        clearSkills.run(userId);
        for (const sid of skillIds) {
          if (typeof sid === 'string' && sid.trim()) {
            insertSkill.run(userId, sid.trim());
          }
        }
        // Titles are cumulative achievements (earned titles remain recorded)
        for (const t of titles) {
          if (t?.id && t?.label) {
            insertTitle.run(userId, t.id.trim(), t.label.trim());
          }
        }
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
      return this.getProgress(userId);
    },
  };
}

export type ProgressRepo = ReturnType<typeof createProgressRepo>;
