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
  throw new RequestError(404, "Unknown reservation action.");
}
