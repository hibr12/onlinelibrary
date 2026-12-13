CREATE TABLE books (
  id text PRIMARY KEY,
  title text NOT NULL,
  author text,
  category text NOT NULL,
  cover text NOT NULL,
  url text NOT NULL,
  position integer NOT NULL
);
