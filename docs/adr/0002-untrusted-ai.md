# ADR 0002: AI is an untrusted proposer

Status: accepted design direction; import engine pending.

Use deterministic validation, reconciliation and explicit preview approval before saving AI-generated rows. Preserve evidence and uncertainty. Local mode fails closed rather than using remote AI. Alternatives: automatic model-to-database writes or manual-only import. Tradeoff: review friction, reduced risk of silent financial corruption.
