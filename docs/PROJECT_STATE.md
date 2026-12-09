# Project state

Baseline: merged dashboard foundation (PR #1). This file records source-level capabilities, not proof of successful deployment.

Present: React/TypeScript/Vite synthetic dashboard, account and period filters, search/sort, category totals, light/dark mode, unit tests, Docker/nginx and Workers static asset configuration. Node 22/npm.

Not implemented: durable storage, private authentication, transaction editing/imports, PDF extraction, Ollama, Workers AI, MCP/OAuth, budgets, recurring payments, public/private deployment separation.

Next slice: shared import schema and deterministic validation with synthetic fixtures; then SQLite/D1 adapters and authenticated API. MCP comes after secure import preview/commit. Local model benchmark follows.

Known gaps: dependency lockfile and reproducible install strategy need review; browser E2E and deployment smoke tests not established. Do not use real statements. Update this document when capabilities or limitations change; link PRs and evidence rather than inventing test results.
