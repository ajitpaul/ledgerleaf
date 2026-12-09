# Cloudflare sandbox runtime

The default wrangler.jsonc and npm run deploy still publish only the static public demo. Copy wrangler.private.example.jsonc to the ignored wrangler.private.jsonc before using the separate Worker, which mounts the shared API, D1 adapter, SQL review store and connected UI. The template defines no routes and disables workers.dev and preview URLs. Runtime access fails closed without the appropriate synthetic mode and authentication settings. This is not a production authentication implementation.

## Local Workers emulator

Use Node 22 and npm install. Run npm run build -- --mode selfhosted. Create .dev.vars.private if desired for your own tooling, but Wrangler with this configuration reads .dev.vars (or explicit --var flags). Set LEDGERLEAF_SYNTHETIC_MODE=enabled and independent 64-character lowercase hex LEDGERLEAF_HUMAN_TOKEN and LEDGERLEAF_AGENT_TOKEN in .dev.vars; generate tokens with openssl rand -hex 32. Never commit the file.

Run npx wrangler d1 migrations apply DB --local --config wrangler.private.jsonc, then npx wrangler d1 execute DB --local --file scripts/seed-sandbox.sql --config wrangler.private.jsonc. Run npx wrangler dev --local --ip 127.0.0.1 --config wrangler.private.jsonc. Open the reported localhost URL and enter the human token in the connected workspace. Local emulator data is separate from Docker SQLite.

## Remote staging (not enabled by default)

Before remote deployment, replace the all-zero database UUID in your ignored local configuration with the existing dedicated sandbox database ID and verify the Worker name and database name. Never deploy the example directly. Manage the custom domain in the Cloudflare dashboard. Confirm the target database in your authenticated account before applying migrations and provisioning credentials through Wrangler secrets. Establish and verify Cloudflare Access protection before attaching any route; do not rely on the development bearer credentials for production. The application verifies Access JWTs in Access mode and external agent JWTs on the separately enabled MCP endpoint. Live policy and issuer configuration remain unverified. Keep workers.dev and preview URLs disabled. Never import real financial data. No remote resources have been created by this change.

D1 imports retain the provisional 99-row limit. Production release requires verified user identity, rate limits, retention/cleanup, overlapping-statement checks, backups and integration verification. MCP remains pending.

## Access-authenticated synthetic staging

Build with npm run build -- --mode accesssandbox. Set LEDGERLEAF_AUTH_MODE=access, LEDGERLEAF_SYNTHETIC_MODE=enabled, ACCESS_ISSUER to the exact HTTPS team origin, ACCESS_AUDIENCE to the application audience and ACCESS_SUBJECT to the single allowed verified user subject. Use a dedicated staging D1 database and seed a synthetic account under owner_id access-demo (not local-demo). Configure and verify Access policies before attaching a route; no service-token policies should grant browser access. Signed assertions are verified in the Worker, and POST requires exact same-origin Origin. Opt-in agent OAuth resource verification is implemented; live interoperability is pending. No real-data support. The local development mode remains available separately.

Follow [staging acceptance checklist](STAGING_CHECKLIST.md) before remote deployment.

## Configuration ownership

Cloudflare dashboard Text variables: LEDGERLEAF_AUTH_MODE=access, LEDGERLEAF_SYNTHETIC_MODE=enabled, ACCESS_ISSUER (exact HTTPS Access team origin), ACCESS_AUDIENCE (application AUD), MCP_ISSUER (exact OAuth issuer), MCP_JWKS_URI (provider JWKS endpoint), MCP_RESOURCE (exact HTTPS /mcp URL), MCP_CLIENT_ID (registered client), MCP_ENABLED=disabled until staging acceptance. ACCESS_SUBJECT and MCP_SUBJECT remain Worker secrets. The local ignored configuration contains the D1 binding DB with the existing database ID; this is not a Text variable. keep_vars=true preserves dashboard-managed variables during Wrangler deployments; do not add a vars block to the local file. No route or routes keys are present so dashboard-managed routes remain authoritative. CI uses the example solely for dry-run bundling. Verify the deployment target and dashboard variables before redeploying. Previously committed public identifiers remain in Git history.
