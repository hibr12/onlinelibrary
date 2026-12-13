import { RequestError, field, readBody } from "./request.mjs";

export async function reading(db, account, req, path) {
  if (!account) throw new RequestError(401, "Sign in to open your shelf.");
  if (req.method === "GET" && path === "/reading/history") {
    const history = await db.query(`
      SELECT l.id, b.id AS "bookId", b.title, CAST(l.due_date AS text) AS "dueDate",
        l.returned_at AS "returnedAt" FROM loans l JOIN books b ON b.id = l.book_id
      WHERE l.account_id = $1 AND l.returned_at IS NOT NULL ORDER BY l.returned_at DESC, l.id DESC`, [account.id]);
    return { history };
  }

  if (req.method === "GET" && path === "/reading/favorites") {
    const favorites = await db.query(`
      SELECT f.book_id AS "bookId", b.title, f.added FROM favorites f JOIN books b ON b.id = f.book_id
      WHERE f.account_id = $1 ORDER BY f.added DESC, b.id`, [account.id]);
    return { favorites };
  }

  if (req.method === "POST" && path === "/reading/save") {
    const { book } = await input(db, req);
    await db.query("INSERT INTO favorites VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
      [account.id, book, new Date().toISOString()]);
    return {};
  }

  if (req.method === "POST" && path === "/reading/unsave") {
    const { book } = await input(db, req);
    await db.query("DELETE FROM favorites WHERE account_id = $1 AND book_id = $2", [account.id, book]);
    return {};
  }

  throw new RequestError(404, "Unknown reading action.");
}

async function input(db, req) {
  const data = await readBody(req);
  const book = field(data, "book", 100);
  if (!await db.hasBook(book)) throw new RequestError(404, "Book not found.");
  return { ...data, book };
}
