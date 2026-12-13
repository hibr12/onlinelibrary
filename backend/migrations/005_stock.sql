CREATE TABLE inventory (
  book_id text PRIMARY KEY REFERENCES books(id),
  copies integer NOT NULL CHECK (copies BETWEEN 0 AND 100000)
);
CREATE INDEX borrowed_copies ON loans(book_id) WHERE returned_at IS NULL;
