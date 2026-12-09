# Database foundation

The shared SQL migration targets SQLite and D1. The TypeScript read repository is scoped by trusted owner ID; adapters accept an injected SQLite connection or D1 binding. No runtime opens a database yet. The local adapter requires a connection with PRAGMA foreign_keys=ON, verified before use. D1 must be tested separately before binding a production database.

Schema: accounts, statements, transactions; composite foreign keys enforce ownership and settlement currency, and unique statement fingerprints prevent repeat statement records. Identical legitimate transactions with distinct IDs remain valid. Application validation is still required for dates, fingerprint provenance, text limits and cross-statement duplicates.

Run schema checks with python3 tests/storage_schema_test.py. TypeScript repository tests run with npm test. Migration is initial-only; subsequent migrations must be versioned. Do not run against existing personal data. Future authenticated import commit must atomically persist statement and rows and bind approval to immutable preview. No write repository, authenticated API, persistent Docker volume or D1 binding is included yet.
