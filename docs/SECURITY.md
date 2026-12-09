# Security and privacy

This initial release is synthetic-data-only. No uploads, authentication or persistence exist.

Before enabling real data: authenticate every private endpoint, enforce per-user ownership, validate OAuth tokens and scopes, add CSRF protection as applicable, rate limit imports, redact logs, provide export/deletion, and review retention. Keep MCP tools least-privileged and use explicit review before import. Never send local data to cloud AI automatically. Uploaded documents are untrusted input, not instructions. Never commit actual financial documents, data, tokens or secrets. Use fabricated fixtures only.

Internal import service distinguishes agent and human principals; these must be derived from verified credentials by the future transport. No caller-supplied identity or approval channel may be trusted. In-memory previews are development-only.

Hosted Access sandbox mode verifies signed assertions against the configured team JWKS, application audience and allowlisted subject. Browser POST requires matching Origin. Development bearer tokens are not accepted in Access mode. No live Access policy or OAuth integration verified; synthetic only.

MCP tool dispatch accepts trusted agent principals only, rejects identity overrides and exposes no approval or transaction commit operation. External transport and token verification remain pending.

The loopback MCP endpoint authenticates agent credentials independently, rejects human credentials and foreign Origin headers, bounds request size and does not execute tools from notifications. It is not mounted in the hosted Worker; OAuth and external interoperability verification remain pending.

Hosted MCP requires explicit enablement in Access sandbox mode. It checks issuer, resource audience, token type, expiry, subject, client ID and scopes; agent privileges cannot approve. Browser Access routes remain separate. Remote issuer and route policy are not configured.
