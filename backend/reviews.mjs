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

  if (req.method === "POST" && path === "/reviews/publish") {
    if (account.role === "suspended") throw new RequestError(403, "Review posting is suspended.");
    const data = await readBody(req);
    const book = field(data, "book", 100);
    if (!await db.hasBook(book)) throw new RequestError(404, "Book not found.");
    const { rating } = data;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new RequestError(400, "Rate from 1 to 5.");
    const body = data.body === "" ? "" : field(data, "body", 1000);
    const [review] = await db.query(`
      INSERT INTO reviews (account_id, book_id, rating, body, updated) VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (account_id, book_id) DO UPDATE SET
        rating = excluded.rating, body = excluded.body, updated = excluded.updated RETURNING id`,
      [account.id, book, rating, body, new Date().toISOString()]);
    return { id: review.id };
  }

  if (req.method === "POST" && path === "/reviews/remove") {
    const id = reviewId(await readBody(req));
    const rows = await db.query("DELETE FROM reviews WHERE id = $1 AND account_id = $2 RETURNING id", [id, account.id]);
    if (!rows.length) throw new RequestError(404, "Review not found.");
    return {};
  }

  if (req.method === "POST" && path === "/reviews/report") {
    const data = await readBody(req);
    const id = reviewId(data);
    const reason = field(data, "reason", 250);
    const rows = await db.query(`
      INSERT INTO reports (review_id, account_id, reason, placed)
        SELECT id, CAST($2 AS integer), $3, $4 FROM reviews WHERE id = $1 AND account_id <> $2
      ON CONFLICT DO NOTHING RETURNING review_id`, [id, account.id, reason, new Date().toISOString()]);
    if (!rows.length) throw new RequestError(409, "Select another reader’s review that you have not reported.");
    return {};
  }

  throw new RequestError(404, "Unknown review action.");
}
