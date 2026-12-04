import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp, type AppRepos } from './app.ts';
import { config } from './config.ts';
import {
  normalizeQueryKey,
  openDb,
  type CachedTreeRow,
  type UserRow,
  type UserTitleRecord,
} from './db.ts';

/**
 * In-memory fallback repos used only if `node:sqlite` is unavailable in the serverless runtime.
 */
function createMemoryRepos(): AppRepos {
  let nextUserId = 1;
  let nextTreeId = 1;
  const usersById = new Map<number, UserRow>();
  const usersByName = new Map<string, UserRow>();
  const treesByKey = new Map<string, CachedTreeRow>();
  const skillsByUser = new Map<number, string[]>();
  const titlesByUser = new Map<number, Map<string, UserTitleRecord>>();

  return {
    users: {
      findById: (id) => usersById.get(id),
      findByUsername: (username) => usersByName.get(username),
      create(username, passwordHash, nickname) {
        if (usersByName.has(username)) {
          throw new Error('UNIQUE constraint failed: users.username');
        }
        const row: UserRow = {
          id: nextUserId++,
          username,
          password_hash: passwordHash,
          nickname,
          token_version: 0,
          created_at: new Date().toISOString(),
        };
        usersById.set(row.id, row);
        usersByName.set(username, row);
        return row;
      },
      updatePassword(id, passwordHash) {
        const u = usersById.get(id);
        if (u) {
          u.password_hash = passwordHash;
          u.token_version += 1;
        }
      },
      revokeTokens(id) {
        const u = usersById.get(id);
        if (u) u.token_version += 1;
      },
      delete(id) {
        const u = usersById.get(id);
        if (u) {
          usersByName.delete(u.username);
          usersById.delete(id);
          skillsByUser.delete(id);
          titlesByUser.delete(id);
        }
      },
    },
    treeCache: {
      find(query, mode) {
        const exact = treesByKey.get(normalizeQueryKey(query, mode));
        if (exact) return exact;
        const baseKey = normalizeQueryKey(query);
        const byBase = treesByKey.get(baseKey);
        if (byBase) return byBase;
        for (const [k, v] of treesByKey.entries()) {
          if (k.startsWith(`${baseKey}::`)) return v;
        }
        return undefined;
      },
      save(query, mode, title, treeJson) {
        const key = normalizeQueryKey(query, mode);
        const existing = treesByKey.get(key);
        treesByKey.set(key, {
          id: existing?.id ?? nextTreeId++,
          query_key: key,
          mode,
          title,
          tree_json: treeJson,
          created_at: existing?.created_at ?? new Date().toISOString(),
        });
      },
      list() {
        return Array.from(treesByKey.values()).map(({ tree_json: _ignored, ...rest }) => rest);
      },
    },
    progress: {
      getProgress(userId) {
        return {
          unlockedSkillIds: skillsByUser.get(userId) ?? [],
          unlockedTitles: Array.from((titlesByUser.get(userId) ?? new Map()).values()),
        };
      },
      syncProgress(userId, skillIds, titles) {
        const cleanSkills = Array.from(
          new Set(skillIds.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim()))
        );
        skillsByUser.set(userId, cleanSkills);
        const tMap = titlesByUser.get(userId) ?? new Map<string, UserTitleRecord>();
        for (const t of titles) {
          if (t?.id && t?.label) {
            tMap.set(t.id.trim(), {
              id: t.id.trim(),
              label: t.label.trim(),
              unlockedAt: tMap.get(t.id.trim())?.unlockedAt ?? new Date().toISOString(),
            });
          }
        }
        titlesByUser.set(userId, tMap);
        return this.getProgress(userId);
      },
    },
  };
}

let cachedApp: ReturnType<typeof createApp> | null = null;

function getApp() {
  if (cachedApp) return cachedApp;
  try {
    const db = openDb(config.dbPath);
    cachedApp = createApp(db);
  } catch (err) {
    console.warn('[vercel-handler] SQLite unavailable, using in-memory fallback:', err);
    cachedApp = createApp(createMemoryRepos());
  }
  return cachedApp;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const app = getApp();
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
