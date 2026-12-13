CREATE TABLE reports (
  review_id integer NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  account_id integer NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  reason text NOT NULL,
  placed text NOT NULL,
  PRIMARY KEY (review_id, account_id)
);
