# Architecture

## Current slice

React and TypeScript static dashboard, Vite build, synthetic transactions, deterministic integer-minor-unit aggregation, Docker/nginx and Workers static assets deployment.

## Planned architecture

- Shared TypeScript financial domain and validated import schema (pure preview implemented; persistence and transport pending).
- Fetch-compatible HTTP handler (unmounted) with Node.js and Worker runtime adapters (planned; see ADR 0003); shared SQLite/D1 schema and read repository foundation added.
- Local Ollama, optional Workers AI, deterministic CSV/PDF parsers.
- MCP server with scoped OAuth, preview and explicit commit operations.
- Preserve currency, transaction kind, source description and evidence. Never aggregate different currencies without explicit conversion.
- Idempotent imports and statement reconciliation; flag ambiguous duplicates rather than dropping valid purchases.
- Keep original statements ephemeral by default.

## Milestones

1. Dashboard foundation and synthetic demo.
2. Persistence, transaction editing and validated import preview.
3. Authentication and Cloudflare D1.
4. MCP import with scoped authorization and review.
5. Local PDF extraction and Ollama benchmark.
6. Recurring payments, budgets, exports and accessibility tests.

Use a single domain layer across transports. Add package boundaries when runtime adapters are introduced; avoid empty packages.
