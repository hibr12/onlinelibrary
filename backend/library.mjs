import { reviews } from "./reviews.mjs";
import { reading } from "./reading.mjs";
import { reservations } from "./reservations.mjs";
import { staff } from "./staff.mjs";
import { RequestError, readBody, field } from "./request.mjs";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { openSQLite } from "./sqlite.mjs";
import { openPostgres } from "./postgres.mjs";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const digest = (value) => createHash("sha256").update(value).digest("hex");
const newToken = () => randomBytes(32).toString("hex");
const sessionAge = 7 * 24 * 60 * 60;
const today = () => new Date().toISOString().slice(0, 10);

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
  return { name: account.name, email: account.email, role: account.role ?? "reader" };
}

export function createLibraryMiddleware(db = process.env.DATABASE_URL
  ? openPostgres(process.env.DATABASE_URL) : openSQLite()) {
  function session(req) {
    const token = req.headers.cookie?.match(/(?:^|;\s*)hibr_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    return token ? digest(token) : null;
  }

  function setCookie(req, res, token, age) {
    const secure = req.socket.encrypted || req.headers["x-forwarded-proto"] === "https";
    res.setHeader("Set-Cookie", `hibr_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? "; Secure" : ""}`);
  }

  async function signIn(req, res, email, password, registration = []) {
    const token = newToken();
    const now = Date.now();
    const results = await db.batch([
      ...registration,
      [`DELETE FROM sessions WHERE expires <= $1 OR (token = $2 AND EXISTS (
        SELECT 1 FROM accounts WHERE email = $3 AND password = $4))`, [now, session(req), email, password]],
      [`INSERT INTO sessions (token, account_id, expires)
        SELECT $1, id, $2 FROM accounts WHERE email = $3 AND password = $4 RETURNING account_id`,
        [digest(token), now + sessionAge * 1000, email, password]],
    ]);
    if (!results.at(-1).length) {
      if (registration.length) throw new RequestError(409, "An account already uses this email.");
      throw new RequestError(401, "Please log in again.");
    }
    setCookie(req, res, token, sessionAge);
  }

  async function handle(req, res, path) {
    if (req.headers["sec-fetch-site"] === "cross-site" && req.method !== "GET") {
      throw new RequestError(403, "This request must come from the library.");
    }

    if (req.method === "GET" && path === "/health") {
      await db.query(`SELECT 1 FROM accounts, sessions, books, availability, loans,
        membership, inventory, reservations, favorites, journal, reviews, reports LIMIT 0`);
      return { status: "ok" };
    }
    if (req.method === "GET" && path === "/books") return { books: await db.books() };

    const [account] = session(req) ? await db.query(`
      SELECT accounts.id, accounts.name, accounts.email, membership.role FROM accounts
      LEFT JOIN membership ON membership.account_id = accounts.id
      JOIN sessions ON accounts.id = sessions.account_id
      WHERE sessions.token = $1 AND sessions.expires > $2`, [session(req), Date.now()]) : [];

    if (path === "/reservations" || path.startsWith("/reservations/")) return reservations(db, account, req, path);
    if (path.startsWith("/reviews/")) return reviews(db, account, req, path);
    if (path.startsWith("/reading/")) return reading(db, account, req, path);
    if (path.startsWith("/staff/")) return staff(db, account, req, path);
    if (req.method === "GET" && path === "/session") return { account: account ? publicAccount(account) : null };
    if (req.method === "POST" && path === "/logout") {
      await readBody(req);
      await db.query("DELETE FROM sessions WHERE token = $1", [session(req)]);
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
      await signIn(req, res, email, password, [
        [`INSERT INTO accounts (name, email, password, recovery)
          VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
          [name, email, password, digest(recoveryCode)]],
      ]);
      return { account: { name, email, role: "reader" }, recoveryCode };
    }
    if (req.method === "POST" && path === "/login") {
      const data = await readBody(req);
      const [user] = await db.query("SELECT accounts.*, membership.role FROM accounts LEFT JOIN membership ON account_id = accounts.id WHERE email = $1", [field(data, "email", 254).toLowerCase()]);
      const matches = await passwordMatches(field(data, "password", 128, false), user?.password ?? dummyPassword);
      if (!matches || !user) throw new RequestError(401, "Email or password is incorrect.");
      await signIn(req, res, user.email, user.password);
      return { account: publicAccount(user) };
    }
    if (req.method === "POST" && path === "/reset") {
      const data = await readBody(req);
      const email = field(data, "email", 254).toLowerCase();
      const recovery = digest(field(data, "recovery code", 64));
      const password = await hashPassword(newPassword(data));
      const recoveryCode = newToken();
      const next = digest(recoveryCode);
      const [updated] = await db.batch([
        [`UPDATE accounts SET password = $1, recovery = $2
          WHERE email = $3 AND recovery = $4 RETURNING id`, [password, next, email, recovery]],
        [`DELETE FROM sessions WHERE account_id IN
          (SELECT id FROM accounts WHERE email = $1 AND recovery = $2)`, [email, next]],
      ]);
      if (!updated.length) throw new RequestError(400, "Email or recovery code is incorrect.");
      setCookie(req, res, "", 0);
      return { recoveryCode };
    }

    if (path === "/loans" && (req.method === "GET" || req.method === "POST")) {
      if (!account) throw new RequestError(401, "Log in to manage your loans.");
      if (req.method === "GET") {
        const loans = await db.query(`
          SELECT id, book_id AS "bookId", CAST(due_date AS TEXT) AS "dueDate"
          FROM loans WHERE account_id = $1 AND returned_at IS NULL ORDER BY due_date, id`, [account.id]);
        return { loans };
      }
      const data = await readBody(req);
      if (account.role === "suspended") throw new RequestError(403, "Borrowing is suspended. Contact the library.");
      const bookId = field(data, "book", 100);
      const dueDate = field(data, "return date", 10);
      const date = new Date(dueDate);
      if (!await db.hasBook(bookId)) throw new RequestError(400, "Choose a book from the catalog.");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(date.valueOf()) ||
          date.toISOString().slice(0, 10) !== dueDate || dueDate < today()) {
        throw new RequestError(400, "Choose a valid return date today or later.");
      }
      const [rows] = await db.batch([
        [`INSERT INTO loans (account_id, book_id, due_date)
          SELECT CAST($1 AS integer), id, $3 FROM availability
          WHERE id = $2 AND (copies IS NULL OR copies - borrowed > (
            SELECT COUNT(*) FROM reservations r WHERE r.book_id = $2 AND r.id < COALESCE(
              (SELECT id FROM reservations WHERE account_id = $1 AND book_id = $2), 2147483647)))
          ON CONFLICT DO NOTHING RETURNING id`, [account.id, bookId, dueDate]],
        [`DELETE FROM reservations WHERE account_id = $1 AND book_id = $2 AND EXISTS (
          SELECT 1 FROM loans WHERE account_id = $1 AND book_id = $2 AND returned_at IS NULL)`,
          [account.id, bookId]],
      ], bookId);
      if (!rows.length) throw new RequestError(409, "Already on loan to you or no copy available. Check your reservations.");
      return {};
    }

    const loan = path.match(/^\/loans\/(\d+)\/return$/);
    if (req.method === "POST" && loan) {
      if (!account) throw new RequestError(401, "Log in to return a book.");
      await readBody(req);
      const id = Number(loan[1]);
      if (!Number.isSafeInteger(id) || id > 2147483647) throw new RequestError(400, "Invalid loan number.");
      const rows = await db.query(`
        UPDATE loans SET returned_at = $1
        WHERE id = $2 AND account_id = $3 AND returned_at IS NULL RETURNING id`,
        [new Date().toISOString(), id, account.id]);
      if (!rows.length) throw new RequestError(404, "This active loan could not be found.");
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
      const known = error instanceof RequestError;
      if (!known) console.error("Library request failed", error.code);
      res.statusCode = known ? error.status : 500;
      res.end(JSON.stringify({ error: known ? error.message : "The library could not complete the request." }));
    });
  };

  middleware.close = () => db.close();
  return middleware;
}
