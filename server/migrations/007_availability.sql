CREATE VIEW availability AS
SELECT b.id, b.title, b.author, b.category, b.cover, b.url, b.position, i.copies,
  CAST((SELECT COUNT(*) FROM loans l WHERE l.book_id = b.id AND l.returned_at IS NULL) AS integer) AS borrowed,
  CAST((SELECT COUNT(*) FROM reservations r WHERE r.book_id = b.id) AS integer) AS waiting
FROM books b LEFT JOIN inventory i ON b.id = i.book_id;
