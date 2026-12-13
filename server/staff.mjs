import { RequestError, field, readBody } from "./request.mjs";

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
    const rows = await db.query(`
      INSERT INTO membership (account_id, role) SELECT id, 'suspended' FROM accounts WHERE id = $1
      ON CONFLICT DO NOTHING RETURNING account_id`, [member]);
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

  throw new RequestError(404, "Unknown librarian action.");
}
