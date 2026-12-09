CREATE TABLE accounts (
 owner_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL,
 currency TEXT NOT NULL CHECK(currency IN ('EUR','USD','GBP','INR','CAD','AUD','CHF','JPY','CZK','PLN')),
 PRIMARY KEY(owner_id,id), UNIQUE(owner_id,id,currency)
) STRICT;
CREATE TABLE statements (
 owner_id TEXT NOT NULL, account_id TEXT NOT NULL, id TEXT NOT NULL,
 currency TEXT NOT NULL, fingerprint TEXT NOT NULL CHECK(length(fingerprint)=64 AND fingerprint NOT GLOB '*[^0-9a-f]*'),
 period_start TEXT NOT NULL, period_end TEXT NOT NULL CHECK(period_end>=period_start),
 expected_net_minor INTEGER CHECK(expected_net_minor BETWEEN -9007199254740991 AND 9007199254740991),
 PRIMARY KEY(owner_id,account_id,id), UNIQUE(owner_id,account_id,fingerprint),
 UNIQUE(owner_id,account_id,id,currency),
 FOREIGN KEY(owner_id,account_id,currency) REFERENCES accounts(owner_id,id,currency)
) STRICT;
CREATE TABLE transactions (
 owner_id TEXT NOT NULL, account_id TEXT NOT NULL, statement_id TEXT NOT NULL, id TEXT NOT NULL,
 transaction_date TEXT NOT NULL, description TEXT NOT NULL, currency TEXT NOT NULL,
 amount_minor INTEGER NOT NULL CHECK(amount_minor BETWEEN 0 AND 9007199254740991),
 kind TEXT NOT NULL CHECK(kind IN ('purchase','refund','repayment','fee','interest')),
 evidence TEXT NOT NULL,
 PRIMARY KEY(owner_id,account_id,statement_id,id),
 FOREIGN KEY(owner_id,account_id,statement_id,currency) REFERENCES statements(owner_id,account_id,id,currency)
) STRICT;
CREATE INDEX transactions_owner_date ON transactions(owner_id,transaction_date,id);
