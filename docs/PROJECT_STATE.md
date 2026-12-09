# Project state

This file records source-level capabilities and verified CI evidence, not proof of successful remote deployment.

## Implemented
- React/TypeScript/Vite synthetic dashboard, period/account filters, category totals, searchable records, light/dark mode.
- Strict statement validation, integer minor units, reconciliation and duplicate candidates, digest-bound human approval and atomic idempotent writes.
- Owner-scoped SQLite/D1 adapters, durable previews, HTTP API and connected import review workspace.
- Loopback Node and Docker runtime, separate human/agent development tokens, persistent volume and local smoke tests.
- Opt-in Cloudflare Worker and D1 sandbox, separate public static demo, Access JWT verification for the human browser and same-origin writes.
- Scoped MCP tools and stateless JSON-response HTTP transport. Hosted MCP verifies external JWT access tokens and exposes protected resource metadata. Human preview-ID handoff is implemented.
- Staging acceptance checklist, hosted read-only smoke script and separate Access-owner synthetic seed.

## Verification
PR #16 merged at 435ec434574ef695c2dbad753f262f47d5e83f3d; PR head CI run 48266651780 concluded success. Hosted smoke script, real OAuth provider, Cloudflare route policy, browser end-to-end testing and live ChatGPT connection have not been verified.

## Next
Select and configure an OAuth provider with compatible tokens and client registration; provision dedicated sandbox resources and verify the staged integration using docs/STAGING_CHECKLIST.md. The operator reports creating ledgerleaf-sandbox; the private Worker configuration references the supplied database ID. Remote existence, migrations and seed data remain unverified. No remote resources have been created by this repository work.

## Outstanding
Real financial data remains unsupported. Production hardening (rate limits, retention/deletion, recovery, security review), fingerprint provenance and overlapping-statement detection, account management, full MCP interoperability, dependency lockfile, PDF extraction, Ollama and Workers AI, budgets, recurring payments and exports remain pending.

Operator reports D1 migrations and synthetic seed completed and Access application created for ledgerleaf.ampaul.in. Staging config now selects Access mode with supplied issuer and audience; owner subject is not configured, MCP remains disabled and no route has been attached. Live verification is pending.

Operator confirms hosted Access login and persistence of two synthetic imported rows after refresh and reconnection. Connected dashboard now renders stored records as its main table, automatically connects in Access mode, and calculates selected-account period metrics from those records. Public static demo retains fixtures. Hosted UI update and browser regression verification pending.

Operator confirms unified hosted dashboard auto-loads both persisted synthetic records. Auth0 EU tenant and dedicated OAuth client identifiers are configured for staging; MCP is still disabled. Owner subject, exact callback, provider token compatibility and path-specific Access policy require verification before enabling MCP. No client secrets or access tokens are stored in the repository.
