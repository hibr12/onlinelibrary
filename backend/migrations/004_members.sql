CREATE TABLE membership (
  account_id integer PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('librarian', 'suspended'))
);
