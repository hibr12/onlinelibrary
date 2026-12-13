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
  throw new RequestError(404, "Unknown review action.");
}
