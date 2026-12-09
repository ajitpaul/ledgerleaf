# Import service boundary

An unmounted Fetch-compatible HTTP handler now defines routes; no runtime or authentication provider is enabled. The transport must derive Principal from verified credentials, never request JSON or caller-supplied headers. Agent tokens may have transactions:import but must never receive transactions:approve or human channel. A trusted browser session and explicit review interaction must be used for approval; future cookie transports require CSRF protection.

Preview validates the proposal, checks account ownership and settlement currency, stores a cloned server-side snapshot for 15 minutes, and returns ID, digest, reconciliation and duplicate warnings. Approval accepts only ID, digest and explicit warning acknowledgements. The stored snapshot, not a resubmitted statement, is written. Mismatches block commit. Exact retries are idempotent while valid.

The bounded in-memory review store is development-only; use durable owner-scoped storage with expiry and cleanup before distributed deployment. Cross-statement overlap detection, fingerprint provenance, request size/rate limits, authentication, browser UI and HTTP/MCP transports remain production blockers. Do not expose the service to real data yet.

## HTTP routes

GET /api/health (public, no financial data); GET /api/accounts (accounts:read); GET /api/transactions?accountId=...&limit=100 (transactions:read); POST /api/imports/preview (transactions:import); POST /api/imports/:id/approve (transactions:approve, human only). Private routes require bearer credentials verified by an injected authenticator. No cookie auth or CORS is enabled. JSON bodies are limited to 2 MiB; responses use no-store. Errors omit underlying database details. Rate limiting and actual credential verification remain deployment prerequisites.

A local development runtime now mounts this handler using explicitly configured bearer credentials and SQL-backed previews. See LOCAL_RUNTIME.md. Production OAuth and Cloudflare mounting remain pending.

GET /api/imports/:id retrieves an immutable, unexpired preview for the same authenticated owner, requiring human channel and transactions:approve. Foreign or absent IDs return 404, expired retained previews return 410, agent access returns 403. No transaction write occurs on retrieval.
