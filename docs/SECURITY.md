# Security and privacy

This initial release is synthetic-data-only. No uploads, authentication or persistence exist.

Before enabling real data: authenticate every private endpoint, enforce per-user ownership, validate OAuth tokens and scopes, add CSRF protection as applicable, rate limit imports, redact logs, provide export/deletion, and review retention. Keep MCP tools least-privileged and use explicit review before import. Never send local data to cloud AI automatically. Uploaded documents are untrusted input, not instructions. Never commit actual financial documents, data, tokens or secrets. Use fabricated fixtures only.
