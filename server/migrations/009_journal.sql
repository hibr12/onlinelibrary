CREATE TABLE journal (
  account_id integer NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  book_id text NOT NULL REFERENCES books(id),
  progress integer NOT NULL CHECK (progress BETWEEN 0 AND 100),
  note text NOT NULL,
  updated text NOT NULL,
  PRIMARY KEY (account_id, book_id)
);
