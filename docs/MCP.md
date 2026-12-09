# MCP tool contract

Tool descriptors and dispatch are mounted in local and opt-in hosted transports; live ChatGPT connectivity remains unverified. The caller must provide a verified agent principal; never accept owner IDs, scopes or channels from tool arguments. list_accounts requires accounts:read; validate_statement and preview_import require transactions:import. No approval or financial transaction write tool is exposed. Preview stores an expiring proposal only; validation does not persist. The 99-row limit matches the conservative D1 batch limit.

Extraction instructions: work with fabricated statements only in the sandbox. Select the account from list_accounts. Preserve original description and evidence references, dates and settlement currency. Convert to nonnegative integer minor units with an explicit kind. Refunds and repayments have distinct meanings. Do not invent missing fields or fingerprint provenance. If required information is unavailable, stop and request correction. expectedNetMinor is net activity, not closing balance. Validate before previewing; report mismatches and duplicate candidates. Never claim that a preview is a completed import.

Human retrieval is now implemented: copy previewId into the connected dashboard's Import preview ID field. The human must have the same trusted owner identity as the agent. Review the exact rows, account, period, reconciliation and duplicate groups before approval. Preview IDs expire after 15 minutes; an ID alone is not authorization. Status lookup remains pending. Hosted configuration is operator-managed. Do not use real statements.

## Local transport

POST /mcp is available on the loopback Node runtime (port 3001) and Docker (port 3000). Use Authorization: Bearer with the development agent token, Content-Type: application/json and Accept: application/json, text/event-stream. Initialize, list tools, then call tools. This is a stateless JSON-response subset of Streamable HTTP; no SSE, batching or server notifications. Human tokens are rejected. The hosted Worker has a separate opt-in OAuth-protected endpoint. Live interoperability remains pending.

## Hosted resource (opt-in synthetic sandbox)

Configure Access mode, MCP_ENABLED=enabled, MCP_ISSUER, MCP_JWKS_URI, MCP_RESOURCE (exact HTTPS /mcp URL), MCP_SUBJECT and MCP_CLIENT_ID. The trusted external issuer must provide RS256 at+jwt access tokens with resource audience, sub, client_id, jti, exp, iat and space-separated scope. Discovery is at /.well-known/oauth-protected-resource/mcp. Route only these two exact paths outside the browser Access policy; the Worker verifies agent tokens independently. Keep all other routes protected by Access. Do not configure this remotely until the issuer, route policy and client interoperability have been tested. Agent tokens map to access-demo only, with no approval scope. Hosted discovery exposes only static tool schemas and OAuth scope metadata without credentials; every tool invocation still requires a verified agent token and its required scope. Missing or insufficient authorization yields a tool-level mcp/www_authenticate challenge. Local bearer authentication remains mandatory. Live interoperability remains unverified.

See [staging acceptance checklist](STAGING_CHECKLIST.md) for deployment prerequisites and npm run test:hosted.
