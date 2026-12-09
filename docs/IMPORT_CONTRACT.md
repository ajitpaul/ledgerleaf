# Proposed import contract

Status: partial implementation in src/import-engine.ts. Version 1 accepts a strict single-settlement-currency statement with up to 2,000 rows, SHA-256-shaped fingerprint, source description and evidence string. Optional expectedNetMinor means purchases + fees + interest minus refunds and repayments (not closing balance). The preview flags identical rows without deleting them; it does not verify fingerprint provenance, compare stored records, authorize accounts, persist previews, or commit. Optional posting dates, normalized categories, original foreign amounts and durable preview lifecycle remain planned. Supported settlement currencies are EUR, USD, GBP, INR, CAD, AUD, CHF, JPY, CZK and PLN. Transaction dates may precede the statement period because posting dates can differ.

Statement metadata: account ID, period start/end, statement currency, optional issuer totals and source fingerprint. Transaction proposal: stable proposal ID, transaction date (ISO calendar date), optional posting date, original merchant description, optional normalized merchant/category, currency, nonnegative integer amountMinor, kind (purchase/refund/repayment/fee/interest), evidence reference, warnings. Original foreign amount/currency may be separate from settled amount/currency. Unknown required fields remain unresolved and block commit; never infer amounts or dates without evidence.

Validation: real calendar dates; supported currency exponent; safe integers and checked sums; explicit kind; account ownership; size limits. Reconcile available issuer totals by documented issuer semantics; distinguish purchases, repayments, refunds, interest, fees and opening/closing balances. Missing totals mean unverified, not reconciled.

Dedup: exact statement fingerprint/idempotency key, then candidate row matches using account, date, currency, amount, kind and source description. Identical legitimate purchases must survive; ambiguous matches require review.

Preview returns normalized rows, warnings, duplicates, reconciliation result, immutable preview ID and expiration. Commit requires authenticated owner, explicit approval of exact preview version, atomic write and idempotent retry; changed rows require new preview. Never accept user identity from model arguments. Record minimal audit metadata, no raw statements in logs.

AI output is untrusted. Strict schema validation, bounded retries, no silent cloud fallback. For scanned inputs, retain source references for review without keeping documents indefinitely.

Internal persistence slice: src/storage/import-writer.ts checks a trusted approval record, SHA-256 digest of normalized proposal, expiry, reconciliation and duplicate acknowledgement. Mismatches block writes. The approval is not yet issued or stored by an authenticated service; callers must not expose this internal interface directly. D1 currently rejects batches above 100 commands (99 transaction rows). Exact retries within approval validity are idempotent; overlapping statement detection remains pending.

Internal service now issues owner-scoped preview IDs and cloned snapshots with 15-minute expiry. Approval requires a human principal with explicit scope and matching digest. Durable review storage and verified transport identity are not implemented.
