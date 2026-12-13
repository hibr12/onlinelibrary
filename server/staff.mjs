import { RequestError } from "./request.mjs";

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
  throw new RequestError(404, "Unknown librarian action.");
}
