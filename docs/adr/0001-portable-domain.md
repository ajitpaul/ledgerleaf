# ADR 0001: Portable financial domain

Status: accepted design direction; adapters pending.

Keep financial validation and calculation independent of transport, persistence and AI provider. Local Node/SQLite and Cloudflare Workers/D1 adapters should share contracts and parity tests. REST and MCP delegate to the same import service. Alternatives: cloud-only or duplicated backends. Tradeoff: adapter complexity, but local privacy and deployment choice remain possible. Revisit when runtime constraints are demonstrated.
