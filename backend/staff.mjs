import { randomUUID } from "node:crypto";
import { RequestError, field, readBody, reviewId } from "./request.mjs";

export async function staff(db, account, req, path) {
  if (!account) throw new RequestError(401, "Please log in.");
  if (account.role !== "librarian") throw new RequestError(403, "Librarian access required.");

  if (req.method === "GET" && path === "/staff/summary") {
    const [summary] = await db.query(`
      SELECT CAST((SELECT COUNT(*) FROM accounts) AS integer) AS members,
        CAST((SELECT COUNT(*) FROM books) AS integer) AS books,
        CAST((SELECT COUNT(*) FROM loans WHERE returned_at IS NULL) AS integer) AS active,
        CAST((SELECT COUNT(*) FROM loans WHERE returned_at IS NULL AND due_date < $1) AS integer) AS overdue`,
      [new Date().toISOString().slice(0, 10)]);
    return summary;
  }
  if (req.method === "GET" && path === "/staff/members") {
    const members = await db.query(`
      SELECT a.id, a.name, a.email, COALESCE(m.role, 'reader') AS role,
        CAST((SELECT COUNT(*) FROM loans WHERE account_id = a.id AND returned_at IS NULL) AS integer) AS active
      FROM accounts a LEFT JOIN membership m ON a.id = m.account_id ORDER BY a.name, a.id`);
    return { members };
  }

  if (req.method === "POST" && path === "/staff/suspend") {
    const { member } = await readBody(req);
    if (!Number.isInteger(member) || member < 1 || member > 2147483647) throw new RequestError(400, "Invalid member.");
    const [rows] = await db.batch([[`
      INSERT INTO membership (account_id, role) SELECT id, 'suspended' FROM accounts WHERE id = $1
      ON CONFLICT DO NOTHING RETURNING account_id`, [member]],
      [`DELETE FROM reservations WHERE account_id = $1 AND EXISTS (
        SELECT 1 FROM membership WHERE account_id = $1 AND role = 'suspended')`, [member]],
    ]);
    if (!rows.length) throw new RequestError(409, "Choose an active reader.");
    return {};
  }

  if (req.method === "POST" && path === "/staff/restore") {
    const { member } = await readBody(req);
    if (!Number.isInteger(member) || member < 1 || member > 2147483647) throw new RequestError(400, "Invalid member.");
    const rows = await db.query("DELETE FROM membership WHERE account_id = $1 AND role = 'suspended' RETURNING account_id", [member]);
    if (!rows.length) throw new RequestError(409, "Choose a suspended reader.");
    return {};
  }

  if (req.method === "GET" && path === "/staff/loans") {
    const loans = await db.query(`
      SELECT l.id, a.name, a.email, b.title, CAST(l.due_date AS TEXT) AS "dueDate"
      FROM loans l JOIN accounts a ON a.id = l.account_id JOIN books b ON b.id = l.book_id
      WHERE l.returned_at IS NULL ORDER BY l.due_date, l.id`);
    return { loans };
  }

  if (req.method === "POST" && path === "/staff/return") {
    const { loan } = await readBody(req);
    if (!Number.isInteger(loan) || loan < 1 || loan > 2147483647) throw new RequestError(400, "Invalid loan.");
    const rows = await db.query(`
      UPDATE loans SET returned_at = $1 WHERE id = $2 AND returned_at IS NULL RETURNING id`,
      [new Date().toISOString(), loan]);
    if (!rows.length) throw new RequestError(404, "Active loan not found.");
    return {};
  }

  if (req.method === "POST" && path === "/staff/create") {
    const values = metadata(await readBody(req));
    const id = randomUUID();
    await db.query(`INSERT INTO books (title, category, author, url, cover, id, position)
      VALUES ($1,$2,$3,$4,$5,$6, (SELECT COALESCE(MAX(position), -1) + 1 FROM books))`, [...values, id]);
    return { id };
  }

  if (req.method === "POST" && path === "/staff/edit") {
    const data = await readBody(req);
    const id = field(data, "book", 100);
    const rows = await db.query(`
      UPDATE books SET title = $1, category = $2, author = $3, url = $4, cover = $5 WHERE id = $6 RETURNING id`,
      [...metadata(data), id]);
    if (!rows.length) throw new RequestError(404, "Book not found.");
    return { id };
  }

  if (req.method === "POST" && path === "/staff/stock") {
    const data = await readBody(req);
    const id = field(data, "book", 100);
    const { copies } = data;
    if (copies !== null && (!Number.isInteger(copies) || copies < 0 || copies > 100000)) {
      throw new RequestError(400, "Choose a stock level from 0 to 100000 or leave it unlimited.");
    }
    if (!await db.hasBook(id)) throw new RequestError(404, "Book not found.");
    if (copies === null) {
      await db.batch([
        ["DELETE FROM inventory WHERE book_id = $1", [id]],
        ["DELETE FROM reservations WHERE book_id = $1", [id]],
      ], id);
    } else {
      const [rows] = await db.batch([[`
        INSERT INTO inventory (book_id, copies)
        SELECT id, CAST($2 AS integer) FROM availability WHERE id = $1 AND borrowed <= $2
        ON CONFLICT (book_id) DO UPDATE SET copies = excluded.copies RETURNING book_id`, [id, copies]]], id);
      if (!rows.length) throw new RequestError(409, "Copies cannot be less than active loans.");
    }
    return {};
  }

  if (req.method === "GET" && path === "/staff/queue") {
    const reservations = await db.query(`
      SELECT r.id, r.placed, b.title, a.name, a.email
      FROM reservations r JOIN accounts a ON r.account_id = a.id JOIN books b ON r.book_id = b.id
      ORDER BY b.title, r.id`);
    return { reservations };
  }

  if (req.method === "GET" && path === "/staff/reports") {
    const reports = await db.query(`
      SELECT r.id, b.title, r.body, r.rating, f.reason, f.placed
      FROM reports f JOIN reviews r ON f.review_id = r.id JOIN books b ON b.id = r.book_id
      ORDER BY f.placed, r.id`);
    return { reports };
  }

  if (req.method === "POST" && path === "/staff/dismiss") {
    const id = reviewId(await readBody(req));
    const rows = await db.query("DELETE FROM reports WHERE review_id = $1 RETURNING review_id", [id]);
    if (!rows.length) throw new RequestError(404, "Report not found.");
    return {};
  }

  if (req.method === "POST" && path === "/staff/moderate") {
    const id = reviewId(await readBody(req));
    const rows = await db.query(`
      DELETE FROM reviews WHERE id = $1 AND EXISTS (SELECT 1 FROM reports WHERE review_id = $1)
      RETURNING id`, [id]);
    if (!rows.length) throw new RequestError(404, "Reported review not found.");
    return {};
  }

  throw new RequestError(404, "Unknown librarian action.");
}

function metadata(data) {
  const title = field(data, "title", 200);
  const category = field(data, "category", 30);
  if (!["Academic", "Fiction", "Religious"].includes(category)) throw new RequestError(400, "Unknown category.");
  const author = data.author == null || data.author === "" ? null : field(data, "author", 150);
  const url = field(data, "url", 1500);
  if (!URL.canParse(url) || new URL(url).protocol !== "https:") throw new RequestError(400, "Use an HTTPS source.");
  const cover = field(data, "cover", 500);
  if (!/^\/[\w .()-]+\.(jpg|png|jpeg|webp)$/i.test(cover) &&
      !(URL.canParse(cover) && new URL(cover).protocol === "https:")) {
    throw new RequestError(400, "Use a local cover filename or an HTTPS image.");
  }
  return [title, category, author, url, cover];
}
