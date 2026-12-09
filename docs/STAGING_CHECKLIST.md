# Hosted synthetic staging acceptance checklist

Do not deploy real financial data. A successful CI run is not proof of hosted interoperability.

## Prerequisites
- Dedicated Cloudflare hostname and D1 sandbox database; no public demo database reuse.
- Cloudflare Access application restricted to the intended human user; verify the exact issuer, audience and subject.
- External OAuth authorization server supporting authorization code + PKCE, resource indicators, appropriate client registration, and the exact access-token profile in docs/MCP.md. Confirm provider compatibility before buying a plan or provisioning credentials.
- Configure a separate client and allowlisted agent subject; grant accounts:read and transactions:import only.
- Use only fabricated statements and disposable staging credentials.

## Deployment sequence (operator actions)
1. Copy wrangler.private.example.jsonc to the ignored wrangler.private.jsonc and set the existing staging database ID before remote operations. Confirm the authenticated Cloudflare account and database name before applying migrations. Apply migrations to the staging database and execute scripts/seed-access-sandbox.sql against that database only.
2. Build npm run build -- --mode accesssandbox. Run a dry run using the private config. Configure the Access settings and synthetic enable flag documented in CLOUDFLARE.md. Keep MCP disabled initially.
3. Establish and verify Access policies before attaching a hostname. Confirm unauthenticated browser and API access is denied. Confirm the human can load the synthetic account.
4. Configure the agent OAuth variables from docs/MCP.md. Exempt only the exact MCP and protected-resource metadata paths from the browser Access policy. Enable MCP after verifying these policies and issuer configuration.
5. Obtain a disposable access token through the configured authorization server. Set MCP_RESOURCE and MCP_ACCESS_TOKEN in the shell securely; run npm run test:hosted. Never paste credentials into chat or logs. This read-only script checks discovery, unauthorized challenge, negotiated protocol, tool discovery and approval denial.
6. Connect the custom MCP app in ChatGPT using the configured HTTPS endpoint and OAuth client. Confirm login and tool discovery with a fabricated statement. Validate, preview, manually load the preview ID and approve in the browser. Confirm rows and totals, exact retry deduplication and denial of agent approval.
7. Record results with dates, commit SHA and sanitized evidence. Revoke disposable credentials and remove any staging route if verification fails.

## Release blockers
The operator reports successful synthetic dashboard persistence and provisioning of an external issuer and client. Live OAuth interoperability remains unverified. No live ChatGPT compatibility is claimed. Rate limits, retention/deletion, recovery, overlapping statements, security review and real-data readiness remain outstanding.
