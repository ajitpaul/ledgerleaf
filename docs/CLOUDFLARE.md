# Cloudflare sandbox runtime

The default wrangler.jsonc and npm run deploy still publish only the static public demo. The separate wrangler.private.jsonc mounts the shared API, D1 adapter, SQL review store and connected UI. It has no public routes, workers.dev or preview URLs, and fails closed unless synthetic mode and distinct development secrets are configured. This is not a production authentication implementation.

## Local Workers emulator

Use Node 22 and npm install. Run npm run build -- --mode selfhosted. Create .dev.vars.private if desired for your own tooling, but Wrangler with this configuration reads .dev.vars (or explicit --var flags). Set LEDGERLEAF_SYNTHETIC_MODE=enabled and independent 64-character lowercase hex LEDGERLEAF_HUMAN_TOKEN and LEDGERLEAF_AGENT_TOKEN in .dev.vars; generate tokens with openssl rand -hex 32. Never commit the file.

Run npx wrangler d1 migrations apply DB --local --config wrangler.private.jsonc, then npx wrangler d1 execute DB --local --file scripts/seed-sandbox.sql --config wrangler.private.jsonc. Run npx wrangler dev --local --ip 127.0.0.1 --config wrangler.private.jsonc. Open the reported localhost URL and enter the human token in the connected workspace. Local emulator data is separate from Docker SQLite.

## Remote staging (not enabled by default)

Do not deploy the sandbox to a public hostname. The staging configuration now references the operator-provided ledgerleaf-sandbox D1 database ID. Confirm the target database in your authenticated account before applying migrations and provisioning credentials through Wrangler secrets. Establish and verify Cloudflare Access protection before attaching any route; do not rely on the development bearer credentials for production. The application verifies Access JWTs in Access mode and external agent JWTs on the separately enabled MCP endpoint. Live policy and issuer configuration remain unverified. Keep workers.dev and preview URLs disabled. Never import real financial data. No remote resources have been created by this change.

D1 imports retain the provisional 99-row limit. Production release requires verified user identity, rate limits, retention/cleanup, overlapping-statement checks, backups and integration verification. MCP remains pending.

## Access-authenticated synthetic staging

Build with npm run build -- --mode accesssandbox. Set LEDGERLEAF_AUTH_MODE=access, LEDGERLEAF_SYNTHETIC_MODE=enabled, ACCESS_ISSUER to the exact HTTPS team origin, ACCESS_AUDIENCE to the application audience and ACCESS_SUBJECT to the single allowed verified user subject. Use a dedicated staging D1 database and seed a synthetic account under owner_id access-demo (not local-demo). Configure and verify Access policies before attaching a route; no service-token policies should grant browser access. Signed assertions are verified in the Worker, and POST requires exact same-origin Origin. Opt-in agent OAuth resource verification is implemented; no issuer or client has been provisioned. No real-data support. The local development mode remains available separately.

Follow [staging acceptance checklist](STAGING_CHECKLIST.md) before remote deployment.
