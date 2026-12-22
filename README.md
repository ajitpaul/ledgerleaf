# Ledgerleaf

Your finances. Your data. Your choice of AI.

A local-first personal finance application designed for statement imports, self-hosting and MCP integration.

## Current status

Early dashboard prototype with fictional data, account and period filters, category totals, searchable transactions and light/dark mode. Local synthetic persistence, development credentials, Cloudflare Access verification and scoped MCP transport are implemented. Hosted OAuth issuer configuration, live ChatGPT connectivity, production hardening and statement extraction remain pending. **Do not use real financial data.**

## Run locally

Requires Node.js 22 and npm.

```sh
npm install
npm run dev
npm test
npm run build
```

## Public portfolio demo

A separate interactive dashboard with 408 fictional transactions and twelve monthly periods is available as an isolated static build. Run `npm run build:demo`, `npm run test:demo-build` and `npm run preview:demo` locally. See [public demo setup and acceptance](docs/PUBLIC_DEMO.md) before deploying to the separate demo hostname. The connected private application is unchanged.

## Local synthetic API

See [local runtime](docs/LOCAL_RUNTIME.md) for the separate loopback SQLite API. The local workspace connects to the API.

## Docker

Copy `.env.example` to `.env` and set two distinct random tokens (generate each with `openssl rand -hex 32`). Then:

```sh
docker compose up --build -d
```

Open http://localhost:3000. The connected synthetic workspace binds to loopback only. Enter the human token in the Local workspace. SQLite persists in a named volume; `docker compose down -v` deletes it. The original Dockerfile still builds the standalone static demo.

## Cloudflare

```sh
npm install
npm run deploy
```

Authenticate Wrangler with your Cloudflare account first. This deploys the synthetic static dashboard only. No real financial data should be deployed until server authentication and storage controls are implemented.

For the separate connected Cloudflare sandbox and local D1 emulator, see [Cloudflare runtime](docs/CLOUDFLARE.md). No public private-workspace deployment is enabled by default.

## ChatGPT integration

The MCP tool contract and local/hosted endpoints are documented in [MCP tools](docs/MCP.md). Follow the [staging acceptance checklist](docs/STAGING_CHECKLIST.md) for the next deployment milestone. No remote integration has been verified.

## Architecture and roadmap

See [architecture](docs/ARCHITECTURE.md) and [security](docs/SECURITY.md). AI agents should read [AGENTS.md](AGENTS.md).

MIT license.
