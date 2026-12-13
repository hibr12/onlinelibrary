import { RequestError, field, readBody, reviewId } from "./request.mjs";

export async function reviews(db, account, req, path) {
  const match = path.match(/^\/reviews\/book\/([a-z0-9-]+)$/);
  if (req.method === "GET" && match) {
    if (!await db.hasBook(match[1])) throw new RequestError(404, "Book not found.");
    const rows = await db.query(`
      SELECT id, rating, body, updated, CASE WHEN account_id = $1 THEN 1 ELSE 0 END AS mine
      FROM reviews WHERE book_id = $2 ORDER BY updated DESC, id DESC`, [account?.id ?? null, match[1]]);
    return { reviews: rows };
  }
  if (!account) throw new RequestError(401, "Sign in to manage reviews.");
  if (req.method === "GET" && path === "/reviews/mine") {
    const reviews = await db.query(`
      SELECT r.id, r.rating, r.body, r.updated, b.id AS "bookId", b.title
      FROM reviews r JOIN books b ON b.id = r.book_id
      WHERE r.account_id = $1 ORDER BY r.updated DESC, r.id DESC`, [account.id]);
    return { reviews };
  }

  throw new RequestError(404, "Unknown review action.");
}
