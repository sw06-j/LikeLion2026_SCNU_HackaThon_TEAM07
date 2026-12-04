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

// server/src/riasec.ts
var RIASEC_TYPE_META = {
  R: { name: "\uD604\uC2E4\uD615", keywords: "\uC2E4\uC6A9\uC801, \uC194\uC9C1\uD568, \uB048\uAE30, \uC190\uC7AC\uC8FC", likes: "\uB3C4\uAD6C\xB7\uAE30\uACC4\uB97C \uB2E4\uB8E8\uACE0 \uBAB8\uC73C\uB85C \uC9C1\uC811 \uB9CC\uB4E4\uACE0 \uACE0\uCE58\uB294 \uC77C", careers: "\uAE30\uACC4\xB7\uC124\uBE44 \uC5D4\uC9C0\uB2C8\uC5B4, \uC804\uAE30\uAE30\uC0AC, \uC2DC\uACF5 \uAE30\uC220\uC790, \uC815\uBE44\uC0AC, \uB85C\uBD07\xB7\uB4DC\uB860 \uC6B4\uC6A9\uC790", aiPoint: "\uD604\uC7A5\uC758 \uBB3C\uB9AC\uC801 \uC791\uC5C5\uC740 AI\uAC00 \uB300\uC2E0\uD558\uAE30 \uC5B4\uB835\uC9C0\uB9CC, \uB2E8\uC21C \uC870\uB9BD\xB7\uAC80\uC0AC\uB294 \uC790\uB3D9\uD654 \uB300\uC0C1\uC785\uB2C8\uB2E4. \uC2A4\uB9C8\uD2B8\uD329\uD1A0\uB9AC\xB7\uB85C\uBD07 \uC6B4\uC6A9 \uC5ED\uB7C9\uC744 \uB354\uD558\uBA74 \uC720\uB9AC\uD569\uB2C8\uB2E4." },
  I: { name: "\uD0D0\uAD6C\uD615", keywords: "\uB17C\uB9AC\uC801, \uD638\uAE30\uC2EC, \uBD84\uC11D\uC801, \uB3C5\uB9BD\uC801", likes: "\uC6D0\uB9AC\uB97C \uD30C\uACE0\uB4E4\uACE0 \uC790\uB8CC\uB97C \uBD84\uC11D\uD574 \uB2F5\uC744 \uCC3E\uB294 \uC77C", careers: "\uC5F0\uAD6C\uC6D0, \uB370\uC774\uD130 \uACFC\uD559\uC790, \uC18C\uD504\uD2B8\uC6E8\uC5B4 \uC5D4\uC9C0\uB2C8\uC5B4, \uC758\uC0AC\xB7\uC57D\uC0AC", aiPoint: "AI\uAC00 \uC870\uC0AC\xB7\uBD84\uC11D \uC18D\uB3C4\uB97C \uD06C\uAC8C \uB192\uC5EC \uC8FC\uB294 \uC99D\uAC15\uD615 \uC601\uC5ED\uC785\uB2C8\uB2E4. AI \uACB0\uACFC\uB97C \uAC80\uC99D\uD558\uB294 \uB2A5\uB825\uC774 \uD575\uC2EC \uACBD\uC7C1\uB825\uC774 \uB429\uB2C8\uB2E4." },
  A: { name: "\uC608\uC220\uD615", keywords: "\uCC3D\uC758\uC801, \uAC10\uC131\uC801, \uC790\uC720\uB85C\uC6C0, \uAC1C\uC131", likes: "\uC544\uC774\uB514\uC5B4\uB97C \uAE00\xB7\uADF8\uB9BC\xB7\uC18C\uB9AC\xB7\uACF5\uC5F0\uC73C\uB85C \uD45C\uD604\uD558\uB294 \uC77C", careers: "UX/UI \uB514\uC790\uC774\uB108, \uC791\uAC00\xB7\uCE74\uD53C\uB77C\uC774\uD130, \uC601\uC0C1 PD, \uC791\uACE1\uAC00, \uACF5\uC5F0 \uAE30\uD68D\uC790", aiPoint: "\uC0DD\uC131\uD615 AI\uAC00 \uCD08\uC548 \uC81C\uC791\uC744 \uBE60\uB974\uAC8C \uB300\uC2E0\uD558\uBBC0\uB85C, \uCF58\uC149\uD2B8\uB97C \uC7A1\uACE0 \uACB0\uACFC\uB97C \uACE0\uB974\uB294 \uAE30\uD68D\uB825\xB7\uC548\uBAA9\uC774 \uCC28\uBCC4\uC810\uC774 \uB429\uB2C8\uB2E4." },
  S: { name: "\uC0AC\uD68C\uD615", keywords: "\uACF5\uAC10, \uCE5C\uC808, \uD611\uB825, \uCC45\uC784\uAC10", likes: "\uC0AC\uB78C\uC744 \uAC00\uB974\uCE58\uACE0 \uB3D5\uACE0 \uB3CC\uBCF4\uB294 \uC77C", careers: "\uAD50\uC0AC, \uC0C1\uB2F4\uC0AC, \uAC04\uD638\uC0AC, \uC0AC\uD68C\uBCF5\uC9C0\uC0AC, HR \uB2F4\uB2F9\uC790", aiPoint: "\uAD00\uACC4\uC640 \uB3CC\uBD04\uC740 \uB300\uCCB4\uAC00 \uC5B4\uB835\uC9C0\uB9CC \uB2E8\uC21C \uC751\uB300\uB294 \uCC57\uBD07\uC774 \uB9E1\uC544 \uAC11\uB2C8\uB2E4. AI\uB85C \uD589\uC815\uC744 \uC904\uC774\uACE0 \uC0AC\uB78C\uC5D0\uAC8C \uC9D1\uC911\uD558\uB294 \uBC29\uD5A5\uC774 \uC720\uB9AC\uD569\uB2C8\uB2E4." },
  E: { name: "\uC9C4\uCDE8\uD615", keywords: "\uC124\uB4DD\uB825, \uB9AC\uB354\uC2ED, \uC790\uC2E0\uAC10, \uB3C4\uC804\uC801", likes: "\uC0AC\uB78C\uC744 \uC774\uB04C\uACE0 \uC124\uB4DD\uD558\uACE0 \uBAA9\uD45C\uB97C \uB2EC\uC131\uD558\uB294 \uC77C", careers: "\uC601\uC5C5\xB7\uB9C8\uCF00\uD305, \uACBD\uC601 \uAE30\uD68D, PM, \uCC3D\uC5C5\uAC00", aiPoint: "\uD310\uB2E8\xB7\uD611\uC0C1\xB7\uCC45\uC784\uC740 \uC0AC\uB78C\uC758 \uBAAB\uC73C\uB85C \uB0A8\uC2B5\uB2C8\uB2E4. AI\uAC00 \uB9CC\uB4E0 \uBD84\uC11D\uC744 \uBC14\uD0D5\uC73C\uB85C \uBE60\uB974\uAC8C \uACB0\uC815\uD558\uB294 \uB2A5\uB825\uC774 \uC911\uC694\uD574\uC9D1\uB2C8\uB2E4." },
  C: { name: "\uAD00\uC2B5\uD615", keywords: "\uAF3C\uAF3C\uD568, \uCCB4\uACC4\uC801, \uC131\uC2E4, \uC815\uD655\uC131", likes: "\uC815\uD574\uC9C4 \uADDC\uCE59\uC5D0 \uB530\uB77C \uC790\uB8CC\uB97C \uC815\uB9AC\xB7\uAE30\uB85D\xB7\uAD00\uB9AC\uD558\uB294 \uC77C", careers: "\uD68C\uACC4\xB7\uC138\uBB34, \uC0AC\uBB34 \uD589\uC815, \uAE08\uC735 \uC0AC\uBB34, \uD488\uC9C8 \uAD00\uB9AC, \uB370\uC774\uD130 \uAD00\uB9AC\uC790", aiPoint: "\uAE09\uC5EC\xB7\uCCAD\uAD6C\xB7\uAE30\uB85D \uAC19\uC740 \uC815\uD615 \uC0AC\uBB34\uB294 \uC790\uB3D9\uD654 \uC601\uD5A5\uC744 \uAC00\uC7A5 \uD06C\uAC8C \uBC1B\uC2B5\uB2C8\uB2E4. \uB370\uC774\uD130 \uAD00\uB9AC\uC640 \uC790\uB3D9\uD654 \uB3C4\uAD6C \uC6B4\uC6A9\uC73C\uB85C \uC5ED\uB7C9\uC744 \uB113\uD788\uB294 \uAC83\uC774 \uC88B\uC2B5\uB2C8\uB2E4." }
};
var RIASEC_QUESTIONS = [
  { code: "R1", displayOrder: 1, type: "R", content: "\uCD9C\uD558 \uC804 \uBD80\uD488\uC758 \uD488\uC9C8\uC744 \uAC80\uC0AC\uD55C\uB2E4", original: "Test the quality of parts before shipment" },
  { code: "I1", displayOrder: 2, type: "I", content: "\uC778\uCCB4\uC758 \uAD6C\uC870\uB97C \uC5F0\uAD6C\uD55C\uB2E4", original: "Study the structure of the human body" },
  { code: "A1", displayOrder: 3, type: "A", content: "\uD569\uCC3D\uB2E8\uC744 \uC9C0\uD718\uD55C\uB2E4", original: "Conduct a musical choir" },
  { code: "S1", displayOrder: 4, type: "S", content: "\uC0AC\uB78C\uB4E4\uC5D0\uAC8C \uC9C4\uB85C \uC0C1\uB2F4\uC744 \uD574 \uC900\uB2E4", original: "Give career guidance to people" },
  { code: "E1", displayOrder: 5, type: "E", content: "\uACE0\uAC1D\uC5D0\uAC8C \uBCF4\uD5D8\uC774\uB098 \uAE08\uC735 \uC0C1\uD488\uC744 \uD310\uB9E4\uD55C\uB2E4", original: "Sell restaurant franchises to individuals" },
  { code: "C1", displayOrder: 6, type: "C", content: "\uC0AC\uBB34\uC2E4\uC758 \uC6D4 \uAE09\uC5EC \uC9C0\uAE09 \uC5C5\uBB34\uB97C \uCC98\uB9AC\uD55C\uB2E4", original: "Generate the monthly payroll checks for an office" },
  { code: "R2", displayOrder: 7, type: "R", content: "\uBCBD\uB3CC\uC744 \uC313\uAC70\uB098 \uD0C0\uC77C\uC744 \uBD99\uC778\uB2E4", original: "Lay brick or tile" },
  { code: "I2", displayOrder: 8, type: "I", content: "\uB3D9\uBB3C\uC758 \uD589\uB3D9\uC744 \uC5F0\uAD6C\uD55C\uB2E4", original: "Study animal behavior" },
  { code: "A2", displayOrder: 9, type: "A", content: "\uC5F0\uADF9\uC744 \uC5F0\uCD9C\uD55C\uB2E4", original: "Direct a play" },
  { code: "S2", displayOrder: 10, type: "S", content: "\uBE44\uC601\uB9AC \uB2E8\uCCB4\uC5D0\uC11C \uC790\uC6D0\uBD09\uC0AC\uB97C \uD55C\uB2E4", original: "Do volunteer work at a non-profit organization" },
  { code: "E2", displayOrder: 11, type: "E", content: "\uBC31\uD654\uC810\uC5D0\uC11C \uC0C1\uD488\uC744 \uD310\uB9E4\uD55C\uB2E4", original: "Sell merchandise at a department store" },
  { code: "C2", displayOrder: 12, type: "C", content: "\uBC14\uCF54\uB4DC \uC2A4\uCE90\uB108\uB85C \uB9E4\uC7A5 \uC7AC\uACE0\uB97C \uC870\uC0AC\uD55C\uB2E4", original: "Inventory supplies using a hand-held computer" },
  { code: "R3", displayOrder: 13, type: "R", content: "\uAC74\uC124 \uD604\uC7A5\uC5D0\uC11C \uC911\uC7A5\uBE44\uB97C \uC6B4\uC804\uD55C\uB2E4", original: "Work on an offshore oil-drilling rig" },
  { code: "I3", displayOrder: 14, type: "I", content: "\uC2DD\uBB3C\uC774\uB098 \uB3D9\uBB3C\uC744 \uC5F0\uAD6C\uD55C\uB2E4", original: "Do research on plants or animals" },
  { code: "A3", displayOrder: 15, type: "A", content: "\uC7A1\uC9C0\uC5D0 \uC2E4\uB9B4 \uADF8\uB9BC\uC774\uB098 \uB514\uC790\uC778\uC744 \uB9CC\uB4E0\uB2E4", original: "Design artwork for magazines" },
  { code: "S3", displayOrder: 16, type: "S", content: "\uC54C\uCF54\uC62C\xB7\uB3C4\uBC15 \uB4F1 \uC911\uB3C5 \uBB38\uC81C\uB97C \uACAA\uB294 \uC0AC\uB78C\uC744 \uB3D5\uB294\uB2E4", original: "Help people who have problems with drugs or alcohol" },
  { code: "E3", displayOrder: 17, type: "E", content: "\uD638\uD154 \uC6B4\uC601\uC744 \uCD1D\uAD04\uD55C\uB2E4", original: "Manage the operations of a hotel" },
  { code: "C3", displayOrder: 18, type: "C", content: "\uCEF4\uD4E8\uD130 \uD504\uB85C\uADF8\uB7A8\uC73C\uB85C \uACE0\uAC1D \uCCAD\uAD6C\uC11C\uB97C \uB9CC\uB4E0\uB2E4", original: "Use a computer program to generate customer bills" },
  { code: "R4", displayOrder: 19, type: "R", content: "\uC804\uC790 \uBD80\uD488\uC744 \uC870\uB9BD\uD55C\uB2E4", original: "Assemble electronic parts" },
  { code: "I4", displayOrder: 20, type: "I", content: "\uC0C8\uB85C\uC6B4 \uCE58\uB8CC\uBC95\uC774\uB098 \uC758\uB8CC \uC2DC\uC220\uC744 \uAC1C\uBC1C\uD55C\uB2E4", original: "Develop a new medical treatment or procedure" },
  { code: "A4", displayOrder: 21, type: "A", content: "\uB178\uB798\uB97C \uB9CC\uB4E0\uB2E4", original: "Write a song" },
  { code: "S4", displayOrder: 22, type: "S", content: "\uD55C \uC0AC\uB78C\uC5D0\uAC8C \uB9DE\uCDA4 \uC6B4\uB3D9\uBC95\uC744 \uAC00\uB974\uCE5C\uB2E4", original: "Teach an individual an exercise routine" },
  { code: "E4", displayOrder: 23, type: "E", content: "\uBBF8\uC6A9\uC2E4\uC774\uB098 \uC774\uBC1C\uC18C\uB97C \uC6B4\uC601\uD55C\uB2E4", original: "Operate a beauty salon or barber shop" },
  { code: "C4", displayOrder: 24, type: "C", content: "\uC9C1\uC6D0 \uC778\uC0AC \uAE30\uB85D\uC744 \uAD00\uB9AC\uD55C\uB2E4", original: "Maintain employee records" },
  { code: "R5", displayOrder: 25, type: "R", content: "\uACF5\uC7A5\uC5D0\uC11C \uAE08\uC18D \uAC00\uACF5 \uAE30\uACC4\uB97C \uB2E4\uB8EC\uB2E4", original: "Operate a grinding machine in a factory" },
  { code: "I5", displayOrder: 26, type: "I", content: "\uC0DD\uBB3C\uD559 \uC5F0\uAD6C\uB97C \uC218\uD589\uD55C\uB2E4", original: "Conduct biological research" },
  { code: "A5", displayOrder: 27, type: "A", content: "\uCC45\uC774\uB098 \uD76C\uACE1\uC744 \uC4F4\uB2E4", original: "Write books or plays" },
  { code: "S5", displayOrder: 28, type: "S", content: "\uAC00\uC871 \uBB38\uC81C\uB85C \uD798\uB4E4\uC5B4\uD558\uB294 \uC0AC\uB78C\uC744 \uB3D5\uB294\uB2E4", original: "Help people with family-related problems" },
  { code: "E5", displayOrder: 29, type: "E", content: "\uB300\uAE30\uC5C5\uC5D0\uC11C \uD55C \uBD80\uC11C\uB97C \uC774\uB048\uB2E4", original: "Manage a department within a large company" },
  { code: "C5", displayOrder: 30, type: "C", content: "\uD1B5\uACC4 \uB4F1 \uC218\uCE58 \uC790\uB8CC\uB97C \uACC4\uC0B0\uD558\uACE0 \uAE30\uB85D\uD55C\uB2E4", original: "Compute and record statistical and other numerical data" },
  { code: "R6", displayOrder: 31, type: "R", content: "\uACE0\uC7A5 \uB09C \uC218\uB3C4\uAF2D\uC9C0\uB97C \uACE0\uCE5C\uB2E4", original: "Fix a broken faucet" },
  { code: "I6", displayOrder: 32, type: "I", content: "\uACE0\uB798 \uAC19\uC740 \uD574\uC591 \uC0DD\uBB3C\uC744 \uC5F0\uAD6C\uD55C\uB2E4", original: "Study whales and other types of marine life" },
  { code: "A6", displayOrder: 33, type: "A", content: "\uC545\uAE30\uB97C \uC5F0\uC8FC\uD55C\uB2E4", original: "Play a musical instrument" },
  { code: "S6", displayOrder: 34, type: "S", content: "\uBC29\uACFC \uD6C4 \uAD50\uC2E4\uC5D0\uC11C \uC544\uC774\uB4E4\uC758 \uD65C\uB3D9\uC744 \uC9C0\uB3C4\uD55C\uB2E4", original: "Supervise the activities of children at a camp" },
  { code: "E6", displayOrder: 35, type: "E", content: "\uC637 \uAC00\uAC8C\uB97C \uC6B4\uC601\uD55C\uB2E4", original: "Manage a clothing store" },
  { code: "C6", displayOrder: 36, type: "C", content: "\uC7A5\uBD80\uC758 \uC218\uC785\xB7\uC9C0\uCD9C \uAE08\uC561\uC744 \uB9DE\uCDB0 \uBCF8\uB2E4", original: "Operate a calculator" },
  { code: "R7", displayOrder: 37, type: "R", content: "\uACF5\uC7A5\uC5D0\uC11C \uC81C\uD488\uC744 \uC870\uB9BD\uD55C\uB2E4", original: "Assemble products in a factory" },
  { code: "I7", displayOrder: 38, type: "I", content: "\uC0DD\uBB3C\uD559 \uC2E4\uD5D8\uC2E4\uC5D0\uC11C \uC77C\uD55C\uB2E4", original: "Work in a biology lab" },
  { code: "A7", displayOrder: 39, type: "A", content: "\uC601\uD654\uB098 TV \uD504\uB85C\uADF8\uB7A8\uC5D0\uC11C \uC2A4\uD134\uD2B8 \uC5F0\uAE30\uB97C \uD55C\uB2E4", original: "Perform stunts for a movie or television show" },
  { code: "S7", displayOrder: 40, type: "S", content: "\uC544\uC774\uB4E4\uC5D0\uAC8C \uAE00 \uC77D\uAE30\uB97C \uAC00\uB974\uCE5C\uB2E4", original: "Teach children how to read" },
  { code: "E7", displayOrder: 41, type: "E", content: "\uC544\uD30C\uD2B8 \uB9E4\uB9E4\uB97C \uC911\uAC1C\uD55C\uB2E4", original: "Sell houses" },
  { code: "C7", displayOrder: 42, type: "C", content: "\uACE0\uAC1D\uC758 \uC740\uD589 \uAC70\uB798\uB97C \uCC98\uB9AC\uD55C\uB2E4", original: "Handle customers bank transactions" },
  { code: "R8", displayOrder: 43, type: "R", content: "\uC8FC\uD0DD\uC5D0 \uBC14\uB2E5\uC7AC\uB97C \uC2DC\uACF5\uD55C\uB2E4", original: "Install flooring in houses" },
  { code: "I8", displayOrder: 44, type: "I", content: "\uBC14\uB2E4 \uBC11 \uC9C0\uD615 \uC9C0\uB3C4\uB97C \uB9CC\uB4E0\uB2E4", original: "Make a map of the bottom of an ocean" },
  { code: "A8", displayOrder: 45, type: "A", content: "\uC5F0\uADF9 \uBB34\uB300 \uC138\uD2B8\uB97C \uB514\uC790\uC778\uD55C\uB2E4", original: "Design sets for plays" },
  { code: "S8", displayOrder: 46, type: "S", content: "\uB178\uC778\uC758 \uC77C\uC0C1\uC0DD\uD65C\uC744 \uB3D5\uB294\uB2E4", original: "Help elderly people with their daily activities" },
  { code: "E8", displayOrder: 47, type: "E", content: "\uCE74\uD398\uB97C \uCC3D\uC5C5\uD574 \uC6B4\uC601\uD55C\uB2E4", original: "Run a toy store" },
  { code: "C8", displayOrder: 48, type: "C", content: "\uBB3C\uD488 \uC785\uCD9C\uACE0 \uAE30\uB85D\uC744 \uAD00\uB9AC\uD55C\uB2E4", original: "Keep shipping and receiving records" }
];
var RIASEC_JOBS = [
  ["mechanical-engineer", "\uAE30\uACC4\xB7\uC124\uBE44 \uC5D4\uC9C0\uB2C8\uC5B4", "RIE", "\uC99D\uAC15\uD615", "\uAE30\uACC4 \uC124\uACC4, \uBB38\uC81C \uD574\uACB0, \uD604\uC7A5 \uC81C\uC5B4"],
  ["electrician", "\uC804\uAE30\uAE30\uC0AC", "RIC", "\uC99D\uAC15\uD615", "\uC804\uAE30 \uC124\uBE44, \uC548\uC804 \uC810\uAC80, \uB3C4\uBA74 \uD574\uC11D"],
  ["drone-operator", "\uB4DC\uB860 \uC6B4\uC6A9\uC790", "RIA", "\uC99D\uAC15\uD615", "\uBE44\uD589 \uD1B5\uC81C, \uCD2C\uC601, \uD604\uC7A5 \uC548\uC804"],
  ["software-engineer", "\uC18C\uD504\uD2B8\uC6E8\uC5B4 \uC5D4\uC9C0\uB2C8\uC5B4", "IRC", "\uC99D\uAC15\uD615", "\uD504\uB85C\uADF8\uB798\uBC0D, \uB17C\uB9AC \uBD84\uC11D, \uD611\uC5C5"],
  ["data-scientist", "\uB370\uC774\uD130 \uACFC\uD559\uC790", "ICA", "\uC99D\uAC15\uD615", "\uB370\uC774\uD130 \uBD84\uC11D, \uD1B5\uACC4, \uAC80\uC99D"],
  ["researcher", "\uC5F0\uAD6C\uC6D0", "IRE", "\uC99D\uAC15\uD615", "\uC5F0\uAD6C \uC124\uACC4, \uC790\uB8CC \uBD84\uC11D, \uBCF4\uACE0"],
  ["ux-designer", "UX/UI \uB514\uC790\uC774\uB108", "AIS", "\uC99D\uAC15\uD615", "UX \uB9AC\uC11C\uCE58, \uC2DC\uAC01 \uB514\uC790\uC778, \uAE30\uD68D"],
  ["writer", "\uC791\uAC00\xB7\uCE74\uD53C\uB77C\uC774\uD130", "AIC", "\uC99D\uAC15\uD615", "\uCF58\uD150\uCE20 \uAE30\uD68D, \uAE00\uC4F0\uAE30, \uD3B8\uC9D1"],
  ["video-director", "\uC601\uC0C1 PD", "AES", "\uC99D\uAC15\uD615", "\uC2A4\uD1A0\uB9AC \uAE30\uD68D, \uCD2C\uC601 \uC5F0\uCD9C, \uD3B8\uC9D1"],
  ["composer", "\uC791\uACE1\uAC00", "AIR", "\uC99D\uAC15\uD615", "\uC791\uACE1, \uD3B8\uACE1, \uC0AC\uC6B4\uB4DC \uAE30\uD68D"],
  ["teacher", "\uAD50\uC0AC", "SAI", "\uC99D\uAC15\uD615", "\uC218\uC5C5 \uC124\uACC4, \uD53C\uB4DC\uBC31, \uC18C\uD1B5"],
  ["counselor", "\uC9C4\uB85C \uC0C1\uB2F4\uC0AC", "SEI", "\uC99D\uAC15\uD615", "\uACBD\uCCAD, \uC0C1\uB2F4, \uC790\uC6D0 \uC815\uBCF4"],
  ["nurse", "\uAC04\uD638\uC0AC", "SRI", "\uC99D\uAC15\uD615", "\uD658\uC790 \uB3CC\uBD04, \uAE30\uB85D, \uC704\uAE30 \uB300\uC751"],
  ["social-worker", "\uC0AC\uD68C\uBCF5\uC9C0\uC0AC", "SIE", "\uC99D\uAC15\uD615", "\uC790\uC6D0 \uC5F0\uACC4, \uC0C1\uB2F4, \uBCF5\uC9C0 \uD589\uC815"],
  ["hr-manager", "HR \uB2F4\uB2F9\uC790", "SEC", "\uC99D\uAC15\uD615", "\uCC44\uC6A9, \uC870\uC9C1 \uC6B4\uC601, \uC0C1\uB2F4"],
  ["marketer", "\uB9C8\uCF00\uD305 \uB2F4\uB2F9\uC790", "EAS", "\uC99D\uAC15\uD615", "\uC2DC\uC7A5 \uBD84\uC11D, \uAE30\uD68D, \uC124\uB4DD"],
  ["entrepreneur", "\uCC3D\uC5C5\uAC00", "EAS", "\uC99D\uAC15\uD615", "\uAE30\uD68C \uBC1C\uAD74, \uACBD\uC601, \uC758\uC0AC\uACB0\uC815"],
  ["project-manager", "\uD504\uB85C\uC81D\uD2B8 \uB9E4\uB2C8\uC800", "EIS", "\uC99D\uAC15\uD615", "\uAE30\uD68D, \uC77C\uC815 \uAD00\uB9AC, \uD611\uC5C5"],
  ["sales-manager", "\uC601\uC5C5\xB7\uC138\uC77C\uC988", "ECS", "\uC99D\uAC15\uD615", "\uACE0\uAC1D \uBD84\uC11D, \uD611\uC0C1, \uAD00\uACC4 \uAD00\uB9AC"],
  ["accountant", "\uD68C\uACC4\xB7\uC138\uBB34 \uB2F4\uB2F9\uC790", "CIE", "\uB300\uCCB4\uD615", "\uC7A5\uBD80, \uC138\uBB34, \uB370\uC774\uD130 \uAC80\uC99D"],
  ["administrator", "\uC0AC\uBB34 \uD589\uC815 \uB2F4\uB2F9\uC790", "CSE", "\uB300\uCCB4\uD615", "\uBB38\uC11C \uAD00\uB9AC, \uC77C\uC815, \uADDC\uC815 \uC900\uC218"],
  ["bank-clerk", "\uAE08\uC735 \uC0AC\uBB34\uC6D0", "CSE", "\uB300\uCCB4\uD615", "\uAE08\uC735 \uC5C5\uBB34, \uAE30\uB85D, \uACE0\uAC1D \uC751\uB300"],
  ["quality-manager", "\uD488\uC9C8 \uAD00\uB9AC \uB2F4\uB2F9\uC790", "CRI", "\uC99D\uAC15\uD615", "\uD488\uC9C8 \uAE30\uC900, \uAC80\uC0AC, \uAC1C\uC120"],
  ["data-manager", "\uB370\uC774\uD130 \uAD00\uB9AC\uC790", "CIR", "\uC99D\uAC15\uD615", "\uB370\uC774\uD130 \uC815\uD569\uC131, \uBCF4\uC548, \uC790\uB3D9\uD654"]
];

// server/src/db.ts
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

    -- RIASEC \uD765\uBBF8\uAC80\uC0AC \uBB38\uD56D\xB7\uC751\uB2F5\xB7\uACB0\uACFC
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
  const options = JSON.stringify([
    { label: "\uC804\uD600 \uD558\uACE0 \uC2F6\uC9C0 \uC54A\uB2E4", score: 1 },
    { label: "\uBCC4\uB85C \uD558\uACE0 \uC2F6\uC9C0 \uC54A\uB2E4", score: 2 },
    { label: "\uBCF4\uD1B5\uC774\uB2E4", score: 3 },
    { label: "\uC870\uAE08 \uD558\uACE0 \uC2F6\uB2E4", score: 4 },
    { label: "\uB9E4\uC6B0 \uD558\uACE0 \uC2F6\uB2E4", score: 5 }
  ]);
  const upsertQuestion = db.prepare(`
    INSERT INTO survey_questions (code, step, category, prompt, options) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      step = excluded.step, category = excluded.category, prompt = excluded.prompt, options = excluded.options
  `);
  db.exec("BEGIN");
  try {
    for (const question of RIASEC_QUESTIONS) {
      upsertQuestion.run(question.code, question.displayOrder, question.type, question.content, options);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  const resultColumns = db.prepare("PRAGMA table_info('riasec_result')").all();
  if (!resultColumns.some((column) => column.name === "recommendations_json")) {
    db.exec("ALTER TABLE riasec_result ADD COLUMN recommendations_json TEXT NOT NULL DEFAULT '[]'");
  }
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
function createSurveyRepo(db) {
  const allQuestions = db.prepare("SELECT * FROM survey_questions ORDER BY step ASC");
  const findQuestion = db.prepare("SELECT * FROM survey_questions WHERE id = ?");
  const insertResponse = db.prepare("INSERT OR REPLACE INTO riasec_response (session_id, user_id, question_id, score) VALUES (?, ?, ?, ?)");
  const insertResult = db.prepare(`
    INSERT INTO riasec_result
      (session_id, user_id, score_r, score_i, score_a, score_s, score_e, score_c, holland_code, warning, recommendations_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const findResults = db.prepare("SELECT * FROM riasec_result WHERE user_id = ? ORDER BY created_at DESC");
  const findLatestResult = db.prepare("SELECT * FROM riasec_result WHERE user_id = ? ORDER BY created_at DESC LIMIT 1");
  return {
    getQuestions: () => allQuestions.all(),
    findQuestion: (id) => findQuestion.get(id),
    saveRIASECResult: (sessionId, userId, scores, hollandCode, warning, recommendationsJson, responses) => {
      db.exec("BEGIN");
      try {
        for (const response of responses) {
          insertResponse.run(sessionId, userId, response.questionId, response.score);
        }
        insertResult.run(
          sessionId,
          userId,
          scores.R,
          scores.I,
          scores.A,
          scores.S,
          scores.E,
          scores.C,
          hollandCode,
          warning,
          recommendationsJson
        );
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    findResults: (userId) => findResults.all(userId),
    findLatestResult: (userId) => findLatestResult.get(userId),
    saveSubmission: () => void 0,
    findProfile: () => void 0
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

// server/src/survey/riasecRoutes.ts
import { randomUUID } from "node:crypto";
import { Router as Router3 } from "express";
var TYPES = ["R", "I", "A", "S", "E", "C"];
function publicQuestion(question) {
  return {
    id: question.id,
    code: question.code,
    step: question.step,
    type: question.category,
    prompt: question.prompt,
    options: JSON.parse(question.options)
  };
}
function createRIASECRouter(users, survey) {
  const router = Router3();
  const auth = requireAuth(users);
  router.get("/questions", auth, (_req, res) => {
    res.json({
      instruction: "\uC544\uB798 \uD65C\uB3D9\uC744 \uC9C1\uC5C5\uC73C\uB85C \uD55C\uB2E4\uACE0 \uC0C1\uC0C1\uD574 \uBCF4\uC138\uC694. \uD560 \uC904 \uC544\uB294\uC9C0\uB294 \uC0DD\uAC01\uD558\uC9C0 \uB9D0\uACE0, \uC5BC\uB9C8\uB098 \uD558\uACE0 \uC2F6\uC740\uC9C0\uB9CC \uB2F5\uD574 \uC8FC\uC138\uC694.",
      questions: survey.getQuestions().map(publicQuestion),
      source: "\uBCF8 \uD765\uBBF8\uAC80\uC0AC \uBB38\uD56D\uC740 Armstrong, Allison & Rounds(2008)\uC758 \uACF5\uAC1C \uB3C4\uBA54\uC778 RIASEC \uCC99\uB3C4\uB97C \uBC88\uC5ED\xB7\uC218\uC815\uD55C \uAC83\uC785\uB2C8\uB2E4."
    });
  });
  router.post("/submit", auth, (req, res) => {
    const me = getAuthUser(res);
    const answers = req.body?.answers;
    if (!Array.isArray(answers) || answers.length !== 48) {
      throw new HttpError(400, "VALIDATION_ERROR", "48\uAC1C \uBB38\uD56D\uC744 \uBAA8\uB450 \uB2F5\uD574\uC57C \uCC44\uC810\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.");
    }
    const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    const fiveCounts = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    const seen = /* @__PURE__ */ new Set();
    for (const answer of answers) {
      if (!Number.isInteger(answer.questionId) || !Number.isInteger(answer.score) || answer.score < 1 || answer.score > 5 || seen.has(answer.questionId)) {
        throw new HttpError(400, "VALIDATION_ERROR", "\uBB38\uD56D \uB610\uB294 \uC751\uB2F5 \uC810\uC218\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
      }
      const question = survey.findQuestion(answer.questionId);
      if (!question) throw new HttpError(400, "VALIDATION_ERROR", "\uC874\uC7AC\uD558\uC9C0 \uC54A\uB294 \uC124\uBB38 \uBB38\uD56D\uC785\uB2C8\uB2E4.");
      seen.add(answer.questionId);
      const type = question.category;
      scores[type] += answer.score;
      if (answer.score === 5) fiveCounts[type] += 1;
    }
    if (seen.size !== 48) throw new HttpError(400, "VALIDATION_ERROR", "48\uAC1C \uBB38\uD56D\uC5D0 \uBAA8\uB450 \uC751\uB2F5\uD574\uC57C \uD569\uB2C8\uB2E4.");
    const ranked = [...TYPES].sort(
      (a, b) => scores[b] - scores[a] || fiveCounts[b] - fiveCounts[a] || a.localeCompare(b)
    );
    const sameTopCount = TYPES.filter((type) => scores[type] === scores[ranked[0]]).length;
    const hollandCode = sameTopCount > 1 ? ranked.slice(0, sameTopCount).join("/") : ranked.slice(0, 3).join("");
    let warning = null;
    const range = Math.max(...TYPES.map((type) => scores[type])) - Math.min(...TYPES.map((type) => scores[type]));
    if (Math.max(...TYPES.map((type) => scores[type])) <= 20) {
      warning = "\uC81C\uC2DC\uB41C \uD65C\uB3D9 \uC804\uBC18\uC5D0 \uD765\uBBF8\uAC00 \uB0AE\uC74C";
    } else if (range < 8) {
      warning = "\uD765\uBBF8\uAC00 \uC544\uC9C1 \uB69C\uB837\uD558\uC9C0 \uC54A\uC74C";
    }
    if (new Set(answers.map((answer) => answer.score)).size === 1) {
      warning = warning ? `${warning}. \uC804\uBD80 \uAC19\uC740 \uC810\uC218\uB85C \uB2F5\uD588\uB294\uC9C0 \uC131\uC758 \uC788\uAC8C \uB2E4\uC2DC \uD655\uC778\uD574 \uC8FC\uC138\uC694.` : "\uC804\uBD80 \uAC19\uC740 \uC810\uC218\uB85C \uB2F5\uD588\uB294\uC9C0 \uC131\uC758 \uC788\uAC8C \uB2E4\uC2DC \uD655\uC778\uD574 \uC8FC\uC138\uC694.";
    }
    const weights = (code) => {
      const result = /* @__PURE__ */ new Map();
      code.slice(0, 3).split("").forEach((type, index) => {
        result.set(type, [3, 2, 1][index]);
      });
      return result;
    };
    const userWeights = weights(ranked.slice(0, 3).join(""));
    const recommendations = RIASEC_JOBS.map(([id, name, jobCode, aiImpact, requiredSkills]) => {
      const jobWeights = weights(jobCode);
      let numerator = 0;
      for (const type of /* @__PURE__ */ new Set([...userWeights.keys(), ...jobWeights.keys()])) {
        numerator += (userWeights.get(type) ?? 0) * (jobWeights.get(type) ?? 0);
      }
      return {
        id,
        name,
        hollandCode: jobCode,
        aiImpact,
        requiredSkills,
        matchRate: Math.round(numerator / 14 * 100)
      };
    }).sort((a, b) => b.matchRate - a.matchRate).slice(0, 5);
    const descriptions = ranked.slice(0, 2).map((type) => ({
      type,
      rank: ranked.indexOf(type) + 1,
      ...RIASEC_TYPE_META[type]
    }));
    const sessionId = randomUUID();
    const savedResponses = answers.map((answer) => ({ questionId: answer.questionId, score: answer.score }));
    survey.saveRIASECResult(
      sessionId,
      me.id,
      scores,
      hollandCode,
      warning,
      JSON.stringify(recommendations),
      savedResponses
    );
    res.status(201).json({
      sessionId,
      hollandCode,
      scores,
      topDescriptions: descriptions,
      recommendations,
      warning,
      source: "\uBCF8 \uD765\uBBF8\uAC80\uC0AC \uBB38\uD56D\uC740 Armstrong, Allison & Rounds(2008)\uC758 \uACF5\uAC1C \uB3C4\uBA54\uC778 RIASEC \uCC99\uB3C4\uB97C \uBC88\uC5ED\xB7\uC218\uC815\uD55C \uAC83\uC785\uB2C8\uB2E4."
    });
  });
  router.get("/profile", auth, (_req, res) => {
    const me = getAuthUser(res);
    const latest = survey.findLatestResult(me.id);
    if (!latest) {
      res.json({ completed: false, profile: null });
      return;
    }
    const recommendations = JSON.parse(latest.recommendations_json);
    const topTypes = latest.holland_code.includes("/") ? latest.holland_code.split("/") : latest.holland_code.split("").slice(0, 2);
    const topDescriptions = topTypes.map((type, index) => ({
      type,
      rank: index + 1,
      ...RIASEC_TYPE_META[type]
    }));
    res.json({
      completed: true,
      profile: {
        sessionId: latest.session_id,
        hollandCode: latest.holland_code,
        scores: {
          R: latest.score_r,
          I: latest.score_i,
          A: latest.score_a,
          S: latest.score_s,
          E: latest.score_e,
          C: latest.score_c
        },
        recommendations,
        warning: latest.warning,
        completedAt: latest.created_at
      }
    });
  });
  return router;
}

// server/src/trees/routes.ts
import { Router as Router4 } from "express";
function createTreeCacheRouter(treeCache) {
  const router = Router4();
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
  const { users, treeCache, progress, survey } = isAppRepos(dbOrRepos) ? dbOrRepos : {
    users: createUserRepo(dbOrRepos),
    treeCache: createTreeCacheRepo(dbOrRepos),
    progress: createProgressRepo(dbOrRepos),
    survey: createSurveyRepo(dbOrRepos)
  };
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/auth", createAuthRouter(users));
  app.use("/api/trees", createTreeCacheRouter(treeCache));
  app.use("/api/progress", createProgressRouter(users, progress));
  if (survey) {
    app.use("/api/riasec", createRIASECRouter(users, survey));
  }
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
