# Project state

Baseline: merged dashboard foundation (PR #1). This file records source-level capabilities, not proof of successful deployment.

Present: React/TypeScript/Vite synthetic dashboard, account and period filters, search/sort, category totals, light/dark mode, unit tests, Docker/nginx and Workers static asset configuration. Node 22/npm.

Not implemented: durable storage, private authentication, transaction editing/imports, PDF extraction, Ollama, Workers AI, MCP/OAuth, budgets, recurring payments, public/private deployment separation.

Implemented in this slice: pure version-1 statement preview validation, net activity reconciliation and within-statement duplicate candidate detection with synthetic tests. No commit operation or external interface exists.

Storage foundation added: shared SQL migration, owner-scoped read repository, injected SQLite/D1 query adapters and schema tests. Atomic write adapters and a digest-bound internal approval writer are now added. Internal import service now checks scoped principals, account ownership and human-only approval against cloned expiring preview snapshots. Development-only memory store added. An unmounted Fetch HTTP handler adds scoped account/transaction reads and preview/approval routes, bounded JSON parsing and non-cacheable responses. Runtime binding, durable review storage and actual credential verification remain pending.

Local synthetic runtime added: Node SQLite connection, tracked migrations, SQL review store, distinct development bearer credentials and loopback HTTP server. Cloudflare runtime, production authentication and browser integration remain pending.

Local development dashboard now includes a synthetic import review workspace and persistent record listing via the Vite loopback proxy. An automated HTTP smoke test covers agent preview, denied agent approval, human commit and idempotent retry. Static production dashboard remains separate.

Local Docker Compose now packages the connected UI and SQLite API in one non-root container with a named volume and loopback-only host publishing. Docker smoke checks are configured.

Cloudflare synthetic sandbox Worker added with a separate D1 binding configuration, explicit enable flag and no public routes by default. Local emulator and dry-run build documented. Production authentication and remote deployment remain pending.

Access-authenticated single-owner synthetic staging mode added with signed assertion verification, issuer/audience/expiry/subject checks, same-origin POST checks and separate browser build mode. Actual Access configuration and live verification are pending.

Internal MCP tool descriptors and scoped dispatch added for account listing, statement validation and import preview. No transport or agent OAuth is enabled.

Human review handoff added: authenticated owner can retrieve a stored preview by ID, review exact rows and approve; agents cannot retrieve through the human endpoint. Local smoke test extended.

Local MCP HTTP transport added with stateless JSON responses, protocol negotiation, agent-only credentials and origin checks. Local smoke test now exercises an MCP-generated preview through human approval.

Opt-in hosted MCP resource now verifies externally issued scoped JWT access tokens and exposes protected resource metadata. External authorization server, client registration, live route configuration and interoperability verification remain pending.

Next slice: authorization server selection and hosted interoperability testing. MCP comes after secure import preview/commit. Local model benchmark follows.

Known gaps: dependency lockfile and reproducible install strategy need review; browser E2E and deployment smoke tests not established. Do not use real statements. Update this document when capabilities or limitations change; link PRs and evidence rather than inventing test results.
