# Standalone public demo

The standalone demo uses a separate HTML entry, React UI and deterministic fictional fixtures: 408 card records from Dec 2025 through Nov 2026, two accounts, purchases, refunds, fees and repayments. It shares the financial calculation helpers with Ledgerleaf, but not the connected workspace, API, MCP, authentication or storage. All interaction state is in memory. It does not accept uploads, store data or make application network requests.

## Local review

```sh
npm install
npm test
npm run build:demo
npm run test:demo-build
npm run preview:demo
```

Open the loopback preview URL. Verify:
- Monthly bars, period dropdown and account filter agree with the summary and transaction table.
- Category selection, search, pagination, sorting and clear filters work; no matches show an empty state.
- Transaction details open and close with the pointer and keyboard; Escape closes the dialog and focus returns to the trigger.
- Light/dark mode and keyboard focus are legible, with no page overflow at mobile widths; wide tables and chart can scroll locally.
- Refunds subtract from spending; repayments are transfers.
- No application API requests are made. A reload resets demo selections.

## Deploy only after CI passes

The separate Worker is `ledgerleaf-demo`; its only configured custom domain is `ledgerleaf-demo.ampaul.in`. This first-level hostname avoids needing deeper-subdomain certificate coverage in a typical Cloudflare full-setup zone. Verify the actual zone and hostname availability before deployment. Do not remove or weaken Access policies for the authenticated Worker. If a wildcard Access policy covers the demo, exclude only the new exact hostname after confirming its isolation.

```sh
npm run build:demo
npm run test:demo-build
npm run check:demo-deploy
# After authenticating Wrangler and reviewing its account / target:
npm run deploy:demo
```

Never attach the private hostname to this Worker or bind D1, secrets, KV, API routes or MCP. The demo has no Worker script, only static assets, custom 404 handling and response headers including a CSP that prohibits connection requests. The existing private configuration and deployment commands remain unchanged. The build rejects unexpected application modules, and artifact validation checks the deployment configuration and representative private-runtime markers. The optional Wrangler dry-run is not a live security test. Run it in your authenticated environment only after reviewing the standalone bundle.

## Live acceptance

From a signed-out browser and without credentials, verify HTTPS loads the demo, filters and details behave correctly, and response headers contain the expected CSP. Verify the auth-protected application still prompts for authentication. Check that the demo's API and MCP paths return 404, and that no public browser request reaches the private hostname.

```sh
curl -I https://ledgerleaf-demo.ampaul.in/
curl -I https://ledgerleaf-demo.ampaul.in/api/accounts
curl -I https://ledgerleaf-demo.ampaul.in/mcp
curl -I https://ledgerleaf.ampaul.in/
```

Expect 200 for the demo root, 404 for unknown demo endpoints and a login redirect or authentication denial on the private root. A Cloudflare Access wildcard or existing DNS record may require a dashboard adjustment. Do not restore the portfolio entry until live acceptance passes. To roll back, remove only the demo custom domain or delete only the separate demo Worker after confirming its identity.
