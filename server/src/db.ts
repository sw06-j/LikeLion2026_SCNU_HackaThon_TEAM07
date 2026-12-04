import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { RIASEC_QUESTIONS } from './riasec.ts';

export type Db = DatabaseSync;

export interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  nickname: string;
  token_version: number;
  created_at: string;
}

export interface SurveyQuestionRow {
  id: number;
  code: string;
  step: number;
  category: string;
  prompt: string;
  options: string;
}

export interface RIASECResultRow {
  session_id: string;
  user_id: number;
  score_r: number;
  score_i: number;
  score_a: number;
  score_s: number;
  score_e: number;
  score_c: number;
  holland_code: string;
  warning: string | null;
  recommendations_json: string;
  created_at: string;
}

export function openDb(path: string): Db {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      token_version INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS survey_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      step INTEGER NOT NULL,
      category TEXT NOT NULL,
      prompt TEXT NOT NULL,
      options TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS riasec_response (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 5),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES survey_questions(id) ON DELETE CASCADE,
      UNIQUE(session_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS riasec_result (
      session_id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      score_r INTEGER NOT NULL,
      score_i INTEGER NOT NULL,
      score_a INTEGER NOT NULL,
      score_s INTEGER NOT NULL,
      score_e INTEGER NOT NULL,
      score_c INTEGER NOT NULL,
      holland_code TEXT NOT NULL,
      warning TEXT,
      recommendations_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const questionCount = (db.prepare('SELECT COUNT(*) AS count FROM survey_questions').get() as { count: number }).count;
  if (questionCount !== 48) {
    db.exec('DELETE FROM riasec_response');
    db.exec('DELETE FROM riasec_result');
    db.exec('DELETE FROM survey_questions');
    const insert = db.prepare(
      'INSERT INTO survey_questions (code, step, category, prompt, options) VALUES (?, ?, ?, ?, ?)',
    );
    const options = [
      { label: '전혀 하고 싶지 않다', score: 1 },
      { label: '별로 하고 싶지 않다', score: 2 },
      { label: '보통이다', score: 3 },
      { label: ' 조금 하고 싶다', score: 4 },
      { label: '매우 하고 싶다', score: 5 },
    ];
    for (const question of RIASEC_QUESTIONS) {
      insert.run(question.code, question.displayOrder, question.type, question.content, JSON.stringify(options));
    }
  }
  const resultColumns = db.prepare("PRAGMA table_info('riasec_result')").all() as { name: string }[];
  if (!resultColumns.some((column) => column.name === 'recommendations_json')) {
    db.exec("ALTER TABLE riasec_result ADD COLUMN recommendations_json TEXT NOT NULL DEFAULT '[]'");
  }
  return db;
}

export function createUserRepo(db: Db) {
  const findById = db.prepare('SELECT * FROM users WHERE id = ?');
  const findByUsername = db.prepare('SELECT * FROM users WHERE username = ?');
  const insert = db.prepare('INSERT INTO users (username, password_hash, nickname) VALUES (?, ?, ?)');
  const updatePassword = db.prepare('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?');
  const bumpTokenVersion = db.prepare('UPDATE users SET token_version = token_version + 1 WHERE id = ?');
  const remove = db.prepare('DELETE FROM users WHERE id = ?');

  return {
    findById: (id: number) => findById.get(id) as UserRow | undefined,
    findByUsername: (username: string) => findByUsername.get(username) as UserRow | undefined,
    create(username: string, passwordHash: string, nickname: string): UserRow {
      const { lastInsertRowid } = insert.run(username, passwordHash, nickname);
      return findById.get(lastInsertRowid) as unknown as UserRow;
    },
    updatePassword: (id: number, passwordHash: string) => updatePassword.run(passwordHash, id),
    revokeTokens: (id: number) => bumpTokenVersion.run(id),
    delete: (id: number) => remove.run(id),
  };
}

export type UserRepo = ReturnType<typeof createUserRepo>;

export function createSurveyRepo(db: Db) {
  const allQuestions = db.prepare('SELECT * FROM survey_questions ORDER BY step ASC');
  const findQuestion = db.prepare('SELECT * FROM survey_questions WHERE id = ?');
  const insertResponse = db.prepare('INSERT OR REPLACE INTO riasec_response (session_id, user_id, question_id, score) VALUES (?, ?, ?, ?)');
  const insertResult = db.prepare(`
    INSERT INTO riasec_result
      (session_id, user_id, score_r, score_i, score_a, score_s, score_e, score_c, holland_code, warning, recommendations_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const findResults = db.prepare('SELECT * FROM riasec_result WHERE user_id = ? ORDER BY created_at DESC');
  const findLatestResult = db.prepare('SELECT * FROM riasec_result WHERE user_id = ? ORDER BY created_at DESC LIMIT 1');

  return {
    getQuestions: () => allQuestions.all() as unknown as SurveyQuestionRow[],
    findQuestion: (id: number) => findQuestion.get(id) as SurveyQuestionRow | undefined,
    saveRIASECResult: (
      sessionId: string,
      userId: number,
      scores: Record<'R' | 'I' | 'A' | 'S' | 'E' | 'C', number>,
      hollandCode: string,
      warning: string | null,
      recommendationsJson: string,
      responses: { questionId: number; score: number }[],
    ) => {
      db.exec('BEGIN');
      try {
        for (const response of responses) {
          insertResponse.run(sessionId, userId, response.questionId, response.score);
        }
        insertResult.run(
          sessionId, userId,
          scores.R, scores.I, scores.A, scores.S, scores.E, scores.C,
          hollandCode, warning, recommendationsJson,
        );
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    findResults: (userId: number) => findResults.all(userId) as unknown as RIASECResultRow[],
    findLatestResult: (userId: number) => findLatestResult.get(userId) as unknown as RIASECResultRow | undefined,
    saveSubmission: () => undefined,
    findProfile: () => undefined,
  };
}

export type SurveyRepo = ReturnType<typeof createSurveyRepo>;
