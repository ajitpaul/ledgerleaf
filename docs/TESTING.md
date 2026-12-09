# Verification strategy

Current commands: npm test, npm run build, docker build -t ledgerleaf:ci . (when relevant). CI is configured; consult actual results. Do not mark checks passed unless executed successfully.

Unit: money and currency boundaries, refunds/repayments, category reconciliation, empty inputs, integer overflow and invalid dates. Integration (planned): SQLite/D1 parity, migration rollback or recovery, authorization isolation, preview expiry, atomic commit and idempotent retry. Browser (planned): keyboard navigation, responsive layout, filtering, empty/error states, import correction. Security: adversarial document text, unauthorized access, token audience/scope, request limits, log redaction and local-mode egress.

Extraction benchmark (planned): synthetic statements with ground-truth rows, multiple languages, decimal separators, negative/refund conventions, repeated purchases, page breaks, missing fields, scans and mixed currencies. Report row precision/recall, exact amount/date/currency/kind accuracy, reconciliation rate, unresolved rate, latency, model/version/config and fixture version. Never use personal statements in CI. A reconciled total alone is insufficient to establish row accuracy. No production acceptance threshold until baseline and risk review; deterministic validation must reject invalid proposals.

Definition of done: acceptance criteria met, changed behavior tested, docs current, CI reviewed, limitations stated. Failed or unavailable checks are blockers or explicitly reviewed exceptions, not successes.
