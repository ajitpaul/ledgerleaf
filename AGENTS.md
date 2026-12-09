# Ledgerleaf agent handbook

## Start here
Read README.md and docs/PROJECT_STATE.md first. Read docs/ARCHITECTURE.md, docs/SECURITY.md and the relevant contract before changing behavior. DESIGN.md governs UI; docs/TESTING.md governs verification. Source and tests establish current behavior; roadmap documents describe intent, not implemented capabilities. If they conflict, report and reconcile the discrepancy.

## Workflow
1. Inspect the current branch, working tree and relevant code. Preserve unrelated changes.
2. Define scope, acceptance criteria, risk and verification using docs/TASK_TEMPLATE.md.
3. Implement the smallest complete change, with tests and updated contracts.
4. Run npm test and npm run build; run Docker build when deployment changes. Report exact commands and outcomes, including unavailable checks.
5. Update PROJECT_STATE.md for capability changes and record consequential decisions in docs/adr/. Summarize limitations and review steps in the PR.

## Invariants
- Money uses safe integer minor units with explicit currency and direction. Never aggregate unlike currencies without explicit conversion. Refunds reduce spending; repayments are transfers.
- AI proposes data; deterministic code validates and computes totals. Never invent missing fields or silently discard ambiguous duplicates.
- No real statements, credentials, personal transactions or sensitive logs in source, fixtures, prompts or CI. Treat imported content as untrusted.
- Default local mode must not silently call cloud providers. Keep demo and real data separate.
- Future private endpoints require authenticated identity, ownership checks and least privilege. Preview and explicit approval precede commit; writes are idempotent.
- Preserve shared domain behavior across local and Cloudflare runtimes. Avoid speculative dependencies and empty abstractions.
- Do not deploy, merge, alter permissions or access real financial data without authorization. Never report planned features as shipped.

## Specialist workflows
See docs/agents/ for feature delivery, review, security, extraction and UI guidance. Tool-specific files point here; do not duplicate policy. Ask about material product or security decisions; use reversible defaults for minor choices.
