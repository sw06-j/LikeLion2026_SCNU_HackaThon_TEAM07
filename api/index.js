// server/src/app.ts
import cors from "cors";
import express from "express";

// server/src/auth/routes.ts
import { Router } from "express";

// server/src/errors.ts
var HttpError = class extends Error {
  status;
  code;
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
};
var errorHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ code: err.code, message: err.message });
    return;
  }
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ code: "INVALID_JSON", message: "\uC694\uCCAD \uBCF8\uBB38\uC774 \uC62C\uBC14\uB978 JSON\uC774 \uC544\uB2D9\uB2C8\uB2E4." });
    return;
  }
  if (err?.type === "entity.too.large") {
    res.status(413).json({ code: "PAYLOAD_TOO_LARGE", message: "\uC694\uCCAD\uC774 \uB108\uBB34 \uD07D\uB2C8\uB2E4." });
    return;
  }
  console.error(err);
  res.status(500).json({ code: "INTERNAL_ERROR", message: "\uC11C\uBC84 \uC624\uB958\uAC00 \uBC1C\uC0DD\uD588\uC2B5\uB2C8\uB2E4." });
};

// server/src/auth/token.ts
import jwt from "jsonwebtoken";

// server/src/config.ts
try {
  process.loadEnvFile();
} catch {
}
var DEV_SECRET = "dev-only-secret-do-not-use-in-production";
var isProduction = process.env.NODE_ENV === "production";
var isVercel = Boolean(process.env.VERCEL);
var jwtSecret = process.env.JWT_SECRET || DEV_SECRET;
if (jwtSecret === DEV_SECRET || jwtSecret === "change-me") {
  if (isVercel) {
    jwtSecret = `nachimban-vercel-fallback-${process.env.VERCEL_GIT_COMMIT_SHA || "2026"}`;
    console.warn("[config] Vercel \uD658\uACBD\uC5D0\uC11C JWT_SECRET \uBBF8\uC124\uC815\uC73C\uB85C \uC784\uC2DC \uD3F4\uBC31 \uD0A4\uB97C \uC0AC\uC6A9\uD569\uB2C8\uB2E4.");
  } else if (isProduction) {
    throw new Error("JWT_SECRET \uD658\uACBD\uBCC0\uC218\uB97C \uC124\uC815\uD574\uC57C \uD569\uB2C8\uB2E4.");
  } else {
    console.warn("[config] JWT_SECRET \uC774 \uAE30\uBCF8\uAC12\uC785\uB2C8\uB2E4. \uBC30\uD3EC \uC804\uC5D0 .env \uC5D0\uC11C \uBC14\uAFB8\uC138\uC694.");
  }
}
var config = {
  port: Number(process.env.PORT) || 4e3,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  dbPath: process.env.DB_PATH || (isVercel ? "/tmp/app.db" : "./data/app.db"),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
};

// server/src/auth/token.ts
function signToken(userId, tokenVersion) {
  return jwt.sign({ ver: tokenVersion }, config.jwtSecret, {
    subject: String(userId),
    expiresIn: config.jwtExpiresIn,
    algorithm: "HS256"
  });
}
function verifyToken(token) {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    if (typeof payload === "string" || !payload.sub || typeof payload.ver !== "number") {
      return null;
    }
    return { sub: payload.sub, ver: payload.ver };
  } catch {
    return null;
  }
}

// server/src/auth/middleware.ts
var unauthorized = () => new HttpError(401, "UNAUTHORIZED", "\uB85C\uADF8\uC778\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.");
function requireAuth(users) {
  return (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token) throw unauthorized();
    const payload = verifyToken(token);
    if (!payload) throw unauthorized();
    const user = users.findById(Number(payload.sub));
    if (!user || user.token_version !== payload.ver) throw unauthorized();
    res.locals.user = user;
    next();
  };
}
function getAuthUser(res) {
  return res.locals.user;
}

// server/src/auth/password.ts
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
var scryptAsync = promisify(scrypt);
var KEY_LENGTH = 64;
async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}
async function verifyPassword(password, stored) {
  const [algo, saltHex, hashHex] = stored.split("$");
  if (algo !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

// server/src/auth/validate.ts
var invalid = (message) => new HttpError(400, "VALIDATION_ERROR", message);
function parseUsername(value) {
  if (typeof value !== "string" || !value.trim()) throw invalid("\uC544\uC774\uB514\uB97C \uC785\uB825\uD558\uC138\uC694.");
  const username = value.trim().toLowerCase();
  if (!/^[a-z0-9_]{4,20}$/.test(username)) {
    throw invalid("\uC544\uC774\uB514\uB294 \uC601\uBB38, \uC22B\uC790, \uBC11\uC904(_)\uB85C 4~20\uC790\uC5EC\uC57C \uD569\uB2C8\uB2E4.");
  }
  return username;
}
function parsePassword(value) {
  if (typeof value !== "string" || !value) throw invalid("\uBE44\uBC00\uBC88\uD638\uB97C \uC785\uB825\uD558\uC138\uC694.");
  if (value.length < 8 || value.length > 64) {
    throw invalid("\uBE44\uBC00\uBC88\uD638\uB294 8~64\uC790\uC5EC\uC57C \uD569\uB2C8\uB2E4.");
  }
  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    throw invalid("\uBE44\uBC00\uBC88\uD638\uC5D0\uB294 \uC601\uBB38\uACFC \uC22B\uC790\uAC00 \uBAA8\uB450 \uB4E4\uC5B4\uAC00\uC57C \uD569\uB2C8\uB2E4.");
  }
  return value;
}
function parseNickname(value) {
  if (typeof value !== "string" || !value.trim()) throw invalid("\uB2C9\uB124\uC784\uC744 \uC785\uB825\uD558\uC138\uC694.");
  const nickname = value.trim();
  if ([...nickname].length < 2 || [...nickname].length > 20) {
    throw invalid("\uB2C9\uB124\uC784\uC740 2~20\uC790\uC5EC\uC57C \uD569\uB2C8\uB2E4.");
  }
  return nickname;
}
function requireString(value, message) {
  if (typeof value !== "string" || !value) throw invalid(message);
  return value;
}

// server/src/auth/routes.ts
function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    createdAt: user.created_at
  };
}
var issueToken = (user) => signToken(user.id, user.token_version);
var usernameTaken = () => new HttpError(409, "USERNAME_TAKEN", "\uC774\uBBF8 \uC0AC\uC6A9 \uC911\uC778 \uC544\uC774\uB514\uC785\uB2C8\uB2E4.");
var wrongPassword = () => new HttpError(400, "WRONG_PASSWORD", "\uD604\uC7AC \uBE44\uBC00\uBC88\uD638\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
function createAuthRouter(users) {
  const router = Router();
  const auth = requireAuth(users);
  router.get("/check-username", (req, res) => {
    const username = parseUsername(req.query.username);
    res.json({ username, available: !users.findByUsername(username) });
  });
  router.post("/signup", async (req, res) => {
    const body = req.body ?? {};
    const username = parseUsername(body.username);
    const password = parsePassword(body.password);
    const nickname = parseNickname(body.nickname);
    if (users.findByUsername(username)) throw usernameTaken();
    let user;
    try {
      user = users.create(username, await hashPassword(password), nickname);
    } catch (err) {
      if (String(err).includes("UNIQUE")) throw usernameTaken();
      throw err;
    }
    res.status(201).json({ token: issueToken(user), user: toPublicUser(user) });
  });
  router.post("/login", async (req, res) => {
    const body = req.body ?? {};
    const username = requireString(body.username, "\uC544\uC774\uB514\uB97C \uC785\uB825\uD558\uC138\uC694.").trim().toLowerCase();
    const password = requireString(body.password, "\uBE44\uBC00\uBC88\uD638\uB97C \uC785\uB825\uD558\uC138\uC694.");
    const user = users.findByUsername(username);
    if (!user || !await verifyPassword(password, user.password_hash)) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "\uC544\uC774\uB514 \uB610\uB294 \uBE44\uBC00\uBC88\uD638\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
    }
    res.json({ token: issueToken(user), user: toPublicUser(user) });
  });
  router.get("/me", auth, (_req, res) => {
    res.json({ user: toPublicUser(getAuthUser(res)) });
  });
  router.post("/logout", auth, (_req, res) => {
    users.revokeTokens(getAuthUser(res).id);
    res.status(204).end();
  });
  router.patch("/password", auth, async (req, res) => {
    const me = getAuthUser(res);
    const body = req.body ?? {};
    const currentPassword = requireString(body.currentPassword, "\uD604\uC7AC \uBE44\uBC00\uBC88\uD638\uB97C \uC785\uB825\uD558\uC138\uC694.");
    const newPassword = parsePassword(body.newPassword);
    if (!await verifyPassword(currentPassword, me.password_hash)) throw wrongPassword();
    users.updatePassword(me.id, await hashPassword(newPassword));
    const updated = users.findById(me.id);
    res.json({ token: issueToken(updated), user: toPublicUser(updated) });
  });
  router.delete("/me", auth, async (req, res) => {
    const me = getAuthUser(res);
    const password = requireString((req.body ?? {}).password, "\uBE44\uBC00\uBC88\uD638\uB97C \uC785\uB825\uD558\uC138\uC694.");
    if (!await verifyPassword(password, me.password_hash)) throw wrongPassword();
    users.delete(me.id);
    res.status(204).end();
  });
  return router;
}

// server/src/db.ts
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
function openDb(path) {
  if (path !== ":memory:") {
    mkdirSync(dirname(path), { recursive: true });
  }
  const req = createRequire(import.meta.url);
  const { DatabaseSync: SqliteDatabaseSync } = req("node:sqlite");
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

    -- LLM\uC73C\uB85C \uC0DD\uC131\uB41C \uC9C1\uC5C5 \uD14C\uD06C\uD2B8\uB9AC \uACF5\uC720 \uCE90\uC2DC (\uB3D9\uC77C \uC9C1\uBB34 \uC7AC\uC694\uCCAD \uC2DC \uD1A0\uD070 0 \uC18C\uBAA8)
    CREATE TABLE IF NOT EXISTS career_trees (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      query_key  TEXT    NOT NULL UNIQUE,
      mode       TEXT    NOT NULL,
      title      TEXT    NOT NULL,
      tree_json  TEXT    NOT NULL,
      created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    );

    -- \uC0AC\uC6A9\uC790\uBCC4 \uC804\uC5ED \uD574\uAE08 \uC2A4\uD0AC \uACE0\uC720\uBC88\uD638 (\uC804\uC9C1 \uC2DC \uB2E4\uB978 \uC9C1\uC5C5 \uD14C\uD06C\uD2B8\uB9AC\uC5D0\uB3C4 \uC790\uB3D9 \uC810\uB4F1)
    CREATE TABLE IF NOT EXISTS user_skills (
      user_id     INTEGER NOT NULL,
      skill_id    TEXT    NOT NULL,
      unlocked_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
      PRIMARY KEY (user_id, skill_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- \uC0AC\uC6A9\uC790\uBCC4 \uD574\uAE08\uB41C \uCE6D\uD638/\uC804\uBB38\uAC00 \uC9C1\uBB34 \uAE30\uB85D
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
function createUserRepo(db) {
  const findById = db.prepare("SELECT * FROM users WHERE id = ?");
  const findByUsername = db.prepare("SELECT * FROM users WHERE username = ?");
  const insert = db.prepare(
    "INSERT INTO users (username, password_hash, nickname) VALUES (?, ?, ?)"
  );
  const updatePassword = db.prepare(
    "UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?"
  );
  const bumpTokenVersion = db.prepare(
    "UPDATE users SET token_version = token_version + 1 WHERE id = ?"
  );
  const remove = db.prepare("DELETE FROM users WHERE id = ?");
  return {
    findById: (id) => findById.get(id),
    findByUsername: (username) => findByUsername.get(username),
    create(username, passwordHash, nickname) {
      const { lastInsertRowid } = insert.run(username, passwordHash, nickname);
      return findById.get(lastInsertRowid);
    },
    /** 비밀번호를 바꾸고 기존 토큰을 모두 무효화 */
    updatePassword: (id, passwordHash) => {
      updatePassword.run(passwordHash, id);
    },
    /** 이 사용자의 기존 토큰을 모두 무효화 */
    revokeTokens: (id) => {
      bumpTokenVersion.run(id);
    },
    delete: (id) => {
      remove.run(id);
    }
  };
}
function normalizeQueryKey(raw, mode) {
  const base = raw.trim().toLowerCase().replace(/\s+/g, "");
  return mode && mode !== "AUTO" ? `${base}::${mode.toUpperCase()}` : base;
}
function createTreeCacheRepo(db) {
  const findByKey = db.prepare("SELECT * FROM career_trees WHERE query_key = ?");
  const findByPrefix = db.prepare(
    "SELECT * FROM career_trees WHERE query_key LIKE ? ORDER BY id DESC LIMIT 1"
  );
  const listAll = db.prepare(
    "SELECT id, query_key, mode, title, created_at FROM career_trees ORDER BY id DESC LIMIT 50"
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
    find(query, mode) {
      const exactKey = normalizeQueryKey(query, mode);
      const exact = findByKey.get(exactKey);
      if (exact) return exact;
      const baseKey = normalizeQueryKey(query);
      const byBase = findByKey.get(baseKey);
      if (byBase) return byBase;
      return findByPrefix.get(`${baseKey}::%`);
    },
    save(query, mode, title, treeJson) {
      const key = normalizeQueryKey(query, mode);
      upsert.run(key, mode, title, treeJson);
    },
    list() {
      return listAll.all();
    }
  };
}
function createProgressRepo(db) {
  const getSkills = db.prepare(
    "SELECT skill_id FROM user_skills WHERE user_id = ? ORDER BY unlocked_at ASC"
  );
  const getTitles = db.prepare(
    "SELECT title_id, title_label, unlocked_at FROM user_titles WHERE user_id = ? ORDER BY unlocked_at ASC"
  );
  const clearSkills = db.prepare("DELETE FROM user_skills WHERE user_id = ?");
  const insertSkill = db.prepare(
    "INSERT OR IGNORE INTO user_skills (user_id, skill_id) VALUES (?, ?)"
  );
  const insertTitle = db.prepare(`
    INSERT INTO user_titles (user_id, title_id, title_label)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, title_id) DO UPDATE SET title_label = excluded.title_label
  `);
  return {
    getProgress(userId) {
      const skillRows = getSkills.all(userId);
      const titleRows = getTitles.all(userId);
      return {
        unlockedSkillIds: skillRows.map((r) => r.skill_id),
        unlockedTitles: titleRows.map((r) => ({
          id: r.title_id,
          label: r.title_label,
          unlockedAt: r.unlocked_at
        }))
      };
    },
    syncProgress(userId, skillIds, titles) {
      db.exec("BEGIN");
      try {
        clearSkills.run(userId);
        for (const sid of skillIds) {
          if (typeof sid === "string" && sid.trim()) {
            insertSkill.run(userId, sid.trim());
          }
        }
        for (const t of titles) {
          if (t?.id && t?.label) {
            insertTitle.run(userId, t.id.trim(), t.label.trim());
          }
        }
        db.exec("COMMIT");
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
      return this.getProgress(userId);
    }
  };
}

// server/src/progress/routes.ts
import { Router as Router2 } from "express";
function createProgressRouter(users, progress) {
  const router = Router2();
  const auth = requireAuth(users);
  router.get("/", auth, (_req, res) => {
    const me = getAuthUser(res);
    res.json(progress.getProgress(me.id));
  });
  router.put("/", auth, (req, res) => {
    const me = getAuthUser(res);
    const body = req.body ?? {};
    if (!Array.isArray(body.unlockedSkillIds)) {
      throw new HttpError(
        400,
        "VALIDATION_ERROR",
        "unlockedSkillIds \uBC30\uC5F4\uC774 \uD544\uC694\uD569\uB2C8\uB2E4."
      );
    }
    const titles = Array.isArray(body.unlockedTitles) ? body.unlockedTitles : [];
    const updated = progress.syncProgress(me.id, body.unlockedSkillIds, titles);
    res.json(updated);
  });
  return router;
}

// server/src/trees/routes.ts
import { Router as Router3 } from "express";
function createTreeCacheRouter(treeCache) {
  const router = Router3();
  router.get("/", (_req, res) => {
    res.json({ trees: treeCache.list() });
  });
  router.get("/search", (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const mode = typeof req.query.mode === "string" ? req.query.mode : void 0;
    if (!q) {
      res.json({ found: false, tree: null });
      return;
    }
    const row = treeCache.find(q, mode);
    if (!row) {
      res.json({ found: false, tree: null });
      return;
    }
    try {
      res.json({
        found: true,
        cachedAt: row.created_at,
        tree: JSON.parse(row.tree_json)
      });
    } catch {
      res.json({ found: false, tree: null });
    }
  });
  router.post("/", (req, res) => {
    const body = req.body ?? {};
    const query = typeof body.query === "string" ? body.query.trim() : "";
    const tree = body.tree;
    if (!query || !tree || typeof tree !== "object" || !Array.isArray(tree.nodes)) {
      throw new HttpError(400, "VALIDATION_ERROR", "\uC720\uD6A8\uD55C query\uC640 tree \uAC1D\uCCB4\uAC00 \uD544\uC694\uD569\uB2C8\uB2E4.");
    }
    const mode = tree.mode === "OPEN" ? "OPEN" : "FIXED";
    const title = typeof tree.title === "string" ? tree.title : query;
    treeCache.save(query, mode, title, JSON.stringify(tree));
    res.status(201).json({ saved: true, query, mode, title });
  });
  return router;
}

// server/src/app.ts
function isAppRepos(arg) {
  return typeof arg === "object" && arg !== null && "users" in arg;
}
function createApp(dbOrRepos) {
  const app = express();
  app.disable("x-powered-by");
  const corsOrigin = process.env.CLIENT_ORIGIN ? config.clientOrigin.split(",").map((o) => o.trim()) : process.env.VERCEL ? true : config.clientOrigin.split(",").map((o) => o.trim());
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: "500kb" }));
  const { users, treeCache, progress } = isAppRepos(dbOrRepos) ? dbOrRepos : {
    users: createUserRepo(dbOrRepos),
    treeCache: createTreeCacheRepo(dbOrRepos),
    progress: createProgressRepo(dbOrRepos)
  };
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/auth", createAuthRouter(users));
  app.use("/api/trees", createTreeCacheRouter(treeCache));
  app.use("/api/progress", createProgressRouter(users, progress));
  app.use("/api", () => {
    throw new HttpError(404, "NOT_FOUND", "\uC874\uC7AC\uD558\uC9C0 \uC54A\uB294 API\uC785\uB2C8\uB2E4.");
  });
  app.use(errorHandler);
  return app;
}

// server/src/vercel-handler.ts
function createMemoryRepos() {
  let nextUserId = 1;
  let nextTreeId = 1;
  const usersById = /* @__PURE__ */ new Map();
  const usersByName = /* @__PURE__ */ new Map();
  const treesByKey = /* @__PURE__ */ new Map();
  const skillsByUser = /* @__PURE__ */ new Map();
  const titlesByUser = /* @__PURE__ */ new Map();
  return {
    users: {
      findById: (id) => usersById.get(id),
      findByUsername: (username) => usersByName.get(username),
      create(username, passwordHash, nickname) {
        if (usersByName.has(username)) {
          throw new Error("UNIQUE constraint failed: users.username");
        }
        const row = {
          id: nextUserId++,
          username,
          password_hash: passwordHash,
          nickname,
          token_version: 0,
          created_at: (/* @__PURE__ */ new Date()).toISOString()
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
      }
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
        return void 0;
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
          created_at: existing?.created_at ?? (/* @__PURE__ */ new Date()).toISOString()
        });
      },
      list() {
        return Array.from(treesByKey.values()).map(({ tree_json: _ignored, ...rest }) => rest);
      }
    },
    progress: {
      getProgress(userId) {
        return {
          unlockedSkillIds: skillsByUser.get(userId) ?? [],
          unlockedTitles: Array.from((titlesByUser.get(userId) ?? /* @__PURE__ */ new Map()).values())
        };
      },
      syncProgress(userId, skillIds, titles) {
        const cleanSkills = Array.from(
          new Set(skillIds.filter((s) => typeof s === "string" && s.trim()).map((s) => s.trim()))
        );
        skillsByUser.set(userId, cleanSkills);
        const tMap = titlesByUser.get(userId) ?? /* @__PURE__ */ new Map();
        for (const t of titles) {
          if (t?.id && t?.label) {
            tMap.set(t.id.trim(), {
              id: t.id.trim(),
              label: t.label.trim(),
              unlockedAt: tMap.get(t.id.trim())?.unlockedAt ?? (/* @__PURE__ */ new Date()).toISOString()
            });
          }
        }
        titlesByUser.set(userId, tMap);
        return this.getProgress(userId);
      }
    }
  };
}
var cachedApp = null;
function getApp() {
  if (cachedApp) return cachedApp;
  try {
    const db = openDb(config.dbPath);
    cachedApp = createApp(db);
  } catch (err) {
    console.warn("[vercel-handler] SQLite unavailable, using in-memory fallback:", err);
    cachedApp = createApp(createMemoryRepos());
  }
  return cachedApp;
}
function handler(req, res) {
  const app = getApp();
  return app(req, res);
}
export {
  handler as default
};
