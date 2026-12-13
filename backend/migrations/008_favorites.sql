CREATE TABLE favorites (
  account_id integer NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  book_id text NOT NULL REFERENCES books(id),
  added text NOT NULL,
  PRIMARY KEY (account_id, book_id)
);
