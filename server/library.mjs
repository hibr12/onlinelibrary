import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";
import { catalog } from "../src/catalog.js";

const deriveKey = promisify(scrypt);
const digest = (value) => createHash("sha256").update(value).digest("hex");
const newToken = () => randomBytes(32).toString("hex");
const sessionAge = 7 * 24 * 60 * 60;
const today = () => new Date().toISOString().slice(0, 10);

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readBody(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
    throw new RequestError(415, "Expected JSON.");
  }
  let content = "";
  for await (const chunk of req) {
    content += chunk;
    if (content.length > 4096) throw new RequestError(413, "Request is too large.");
  }
  try {
    const data = JSON.parse(content);
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
    // Malformed request bodies receive the same response.
  }
  throw new RequestError(400, "Invalid request.");
}

function field(data, name, maxLength, trim = true) {
  const value = typeof data[name] === "string" ? data[name] : "";
  const result = trim ? value.trim() : value;
  if (!result.trim() || result.length > maxLength) {
    throw new RequestError(400, `Enter a valid ${name}.`);
  }
  return result;
}

function newPassword(data) {
  const password = field(data, "password", 128, false);
  if (password.length < 8) throw new RequestError(400, "Use at least eight characters for your password.");
  return password;
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}

const dummyPassword = `${newToken()}:${"0".repeat(128)}`;

async function passwordMatches(password, stored) {
  const [salt, hex] = stored.split(":");
  const key = await deriveKey(password, salt, 64);
  return timingSafeEqual(key, Buffer.from(hex, "hex"));
}

function publicAccount(account) {
  return { name: account.name, email: account.email };
}

export function createLibraryMiddleware(databasePath = resolve(process.env.HIBR_DATABASE ?? ".library-data/library.sqlite")) {
  if (databasePath !== ":memory:") mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(databasePath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL, recovery TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id),
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS loans (
      id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id),
      book_id TEXT NOT NULL, due_date TEXT NOT NULL, returned_at TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS one_active_loan
      ON loans(account_id, book_id) WHERE returned_at IS NULL;
  `);

  function session(req) {
    const token = req.headers.cookie?.match(/(?:^|;\s*)hibr_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    return token ? digest(token) : null;
  }

  function setCookie(req, res, token, age) {
    const secure = req.socket.encrypted || req.headers["x-forwarded-proto"] === "https";
    res.setHeader("Set-Cookie", `hibr_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? "; Secure" : ""}`);
  }

  function signIn(req, res, accountId) {
    db.prepare("DELETE FROM sessions WHERE expires <= ? OR token = ?").run(Date.now(), session(req));
    const token = newToken();
    db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(digest(token), accountId, Date.now() + sessionAge * 1000);
    setCookie(req, res, token, sessionAge);
  }

  async function handle(req, res, path) {
    if (req.headers["sec-fetch-site"] === "cross-site" && req.method !== "GET") {
      throw new RequestError(403, "This request must come from the library.");
    }

    const account = db.prepare(`
      SELECT accounts.* FROM accounts JOIN sessions ON accounts.id = sessions.account_id
      WHERE sessions.token = ? AND sessions.expires > ?
    `).get(session(req), Date.now());

    if (req.method === "GET" && path === "/session") return { account: account ? publicAccount(account) : null };
    if (req.method === "POST" && path === "/logout") {
      await readBody(req);
      db.prepare("DELETE FROM sessions WHERE token = ?").run(session(req));
      setCookie(req, res, "", 0);
      return {};
    }
    if (req.method === "POST" && path === "/register") {
      const data = await readBody(req);
      const name = field(data, "name", 120);
      const email = field(data, "email", 254).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RequestError(400, "Enter a valid email address.");
      const password = await hashPassword(newPassword(data));
      const recoveryCode = newToken();
      const result = db.prepare("INSERT OR IGNORE INTO accounts (name, email, password, recovery) VALUES (?, ?, ?, ?)")
        .run(name, email, password, digest(recoveryCode));
      if (!result.changes) throw new RequestError(409, "An account already uses this email.");
      signIn(req, res, result.lastInsertRowid);
      return { account: { name, email }, recoveryCode };
    }
    if (req.method === "POST" && path === "/login") {
      const data = await readBody(req);
      const user = db.prepare("SELECT * FROM accounts WHERE email = ?").get(field(data, "email", 254).toLowerCase());
      const matches = await passwordMatches(field(data, "password", 128, false), user?.password ?? dummyPassword);
      if (!matches || !user) throw new RequestError(401, "Email or password is incorrect.");
      signIn(req, res, user.id);
      return { account: publicAccount(user) };
    }
    if (req.method === "POST" && path === "/reset") {
      const data = await readBody(req);
      const email = field(data, "email", 254).toLowerCase();
      const recovery = digest(field(data, "recovery code", 64));
      const password = await hashPassword(newPassword(data));
      const recoveryCode = newToken();
      const user = db.prepare("UPDATE accounts SET password = ?, recovery = ? WHERE email = ? AND recovery = ? RETURNING id")
        .get(password, digest(recoveryCode), email, recovery);
      if (!user) throw new RequestError(400, "Email or recovery code is incorrect.");
      db.prepare("DELETE FROM sessions WHERE account_id = ?").run(user.id);
      db.prepare("DELETE FROM sessions WHERE token = ?").run(session(req));
      setCookie(req, res, "", 0);
      return { recoveryCode };
    }

    if (path === "/loans" && (req.method === "GET" || req.method === "POST")) {
      if (!account) throw new RequestError(401, "Log in to manage your loans.");
      if (req.method === "GET") {
        const loans = db.prepare("SELECT id, book_id AS bookId, due_date AS dueDate FROM loans WHERE account_id = ? AND returned_at IS NULL ORDER BY due_date, id").all(account.id);
        return { loans };
      }
      const data = await readBody(req);
      const bookId = field(data, "book", 100);
      const dueDate = field(data, "return date", 10);
      const date = new Date(dueDate);
      if (!catalog.some((book) => book.id === bookId)) throw new RequestError(400, "Choose a book from the catalog.");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(date.valueOf()) ||
          date.toISOString().slice(0, 10) !== dueDate || dueDate < today()) {
        throw new RequestError(400, "Choose a valid return date today or later.");
      }
      const result = db.prepare("INSERT OR IGNORE INTO loans (account_id, book_id, due_date) VALUES (?, ?, ?)").run(account.id, bookId, dueDate);
      if (!result.changes) throw new RequestError(409, "You already have an active loan for this book.");
      return {};
    }

    const loan = path.match(/^\/loans\/(\d+)\/return$/);
    if (req.method === "POST" && loan) {
      if (!account) throw new RequestError(401, "Log in to return a book.");
      await readBody(req);
      const result = db.prepare("UPDATE loans SET returned_at = ? WHERE id = ? AND account_id = ? AND returned_at IS NULL")
        .run(new Date().toISOString(), loan[1], account.id);
      if (!result.changes) throw new RequestError(404, "This active loan could not be found.");
      return {};
    }

    throw new RequestError(404, "This library action could not be found.");
  }

  const middleware = (req, res, next) => {
    const path = req.url?.split("?")[0];
    if (!path?.startsWith("/api/")) return next();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    handle(req, res, path.slice(4)).then((result) => {
      res.end(JSON.stringify(result));
    }).catch((error) => {
      if (!(error instanceof RequestError)) console.error(error);
      res.statusCode = error.status ?? 500;
      res.end(JSON.stringify({ error: error.status ? error.message : "The library could not complete the request." }));
    });
  };

  middleware.close = () => db.close();
  return middleware;
}
