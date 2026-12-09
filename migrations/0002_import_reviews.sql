CREATE TABLE import_reviews (
 owner_id TEXT NOT NULL, id TEXT NOT NULL, digest TEXT NOT NULL,
 expires_at INTEGER NOT NULL, payload TEXT NOT NULL,
 PRIMARY KEY(owner_id,id)
) STRICT;
CREATE INDEX import_reviews_expiry ON import_reviews(expires_at);
