# Proposed import contract

Status: specification, not implemented. Version the contract before exposing it over REST or MCP.

Statement metadata: account ID, period start/end, statement currency, optional issuer totals and source fingerprint. Transaction proposal: stable proposal ID, transaction date (ISO calendar date), optional posting date, original merchant description, optional normalized merchant/category, currency, nonnegative integer amountMinor, kind (purchase/refund/repayment/fee/interest), evidence reference, warnings. Original foreign amount/currency may be separate from settled amount/currency. Unknown required fields remain unresolved and block commit; never infer amounts or dates without evidence.

Validation: real calendar dates; supported currency exponent; safe integers and checked sums; explicit kind; account ownership; size limits. Reconcile available issuer totals by documented issuer semantics; distinguish purchases, repayments, refunds, interest, fees and opening/closing balances. Missing totals mean unverified, not reconciled.

Dedup: exact statement fingerprint/idempotency key, then candidate row matches using account, date, currency, amount, kind and source description. Identical legitimate purchases must survive; ambiguous matches require review.

Preview returns normalized rows, warnings, duplicates, reconciliation result, immutable preview ID and expiration. Commit requires authenticated owner, explicit approval of exact preview version, atomic write and idempotent retry; changed rows require new preview. Never accept user identity from model arguments. Record minimal audit metadata, no raw statements in logs.

AI output is untrusted. Strict schema validation, bounded retries, no silent cloud fallback. For scanned inputs, retain source references for review without keeping documents indefinitely.
