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

- Dedicated public demo build: 408 deterministic fictional records, monthly and account filters, trend and category exploration, search/sort/pagination, transaction details, light/dark mode. Independent assets-only deployment target and bundle boundary; live deployment remains unverified.

## Verification
PR #20 CI passed and the operator verified the hosted dashboard automatically loads both persisted synthetic rows. Operator reports configuring the external OAuth client and owner secret. Live OAuth token compatibility, route exceptions, hosted smoke and ChatGPT integration remain unverified.

## Next
Move deployment identifiers to dashboard Text variables and retain owner subjects as Worker secrets. Copy the example config to an ignored local file with the existing D1 database ID. CI uses the example for dry-run bundling. Keep MCP disabled until staging acceptance; verify the callback, token profile and path-specific Access policy.

## Outstanding
Real financial data remains unsupported. Production hardening (rate limits, retention/deletion, recovery, security review), fingerprint provenance and overlapping-statement detection, account management, full MCP interoperability, dependency lockfile, PDF extraction, Ollama and Workers AI, budgets, recurring payments and exports remain pending.

Operator verified dashboard persistence and environment preservation after configuration cleanup, and reported unauthenticated root 302 and both disabled MCP paths 404. Hosted OAuth discovery now advertises static tool schemas and per-tool scopes; every protected call requires an authenticated agent with the required scope. Live OAuth compatibility and enabled endpoint tests remain pending.
