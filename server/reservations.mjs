import { RequestError, field, readBody } from "./request.mjs";

export async function reservations(db, account, req, path) {
  if (!account) throw new RequestError(401, "Log in to manage reservations.");
  if (req.method === "GET" && path === "/reservations") {
    const reservations = await db.query(`
      SELECT r.book_id AS "bookId", r.placed, a.title, a.copies - a.borrowed AS available,
        CAST((SELECT COUNT(*) FROM reservations q
          WHERE q.book_id = r.book_id AND q.id <= r.id) AS integer) AS rank
      FROM reservations r JOIN availability a ON a.id = r.book_id
      WHERE r.account_id = $1 ORDER BY r.id`, [account.id]);
    return { reservations };
  }
  if (req.method === "POST" && path === "/reservations") {
    if (account.role === "suspended") throw new RequestError(403, "Borrowing is suspended.");
    const book = field(await readBody(req), "book", 100);
    if (!await db.hasBook(book)) throw new RequestError(404, "Book not found.");
    const [rows] = await db.batch([[`
      INSERT INTO reservations (account_id, book_id, placed)
      SELECT CAST($1 AS integer), id, $3 FROM availability
      WHERE id = $2 AND copies <= borrowed + waiting
        AND NOT EXISTS (SELECT 1 FROM loans WHERE account_id = $1 AND book_id = $2 AND returned_at IS NULL)
      ON CONFLICT DO NOTHING RETURNING id`, [account.id, book, new Date().toISOString()]]], book);
    if (!rows.length) throw new RequestError(409, "Only unavailable books you have not borrowed or reserved can be reserved.");
    return {};
  }

  if (req.method === "POST" && path === "/reservations/cancel") {
    const book = field(await readBody(req), "book", 100);
    const [rows] = await db.batch([[
      "DELETE FROM reservations WHERE account_id = $1 AND book_id = $2 RETURNING id", [account.id, book],
    ]], book);
    if (!rows.length) throw new RequestError(404, "Reservation not found.");
    return {};
  }

  throw new RequestError(404, "Unknown reservation action.");
}
