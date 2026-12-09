# Ledgerleaf

Your finances. Your data. Your choice of AI.

A local-first personal finance application designed for statement imports, self-hosting and MCP integration.

## Current status

Early dashboard prototype with fictional data, account and period filters, category totals, searchable transactions and light/dark mode. No persistence, authentication, statement extraction or MCP server yet. **Do not use real financial data.**

## Run locally

Requires Node.js 22 and npm.

```sh
npm install
npm run dev
npm test
npm run build
```

## Local synthetic API

See [local runtime](docs/LOCAL_RUNTIME.md) for the separate loopback SQLite API. The dashboard remains synthetic and is not connected yet.

## Docker

```sh
docker compose up --build -d
```

Open http://localhost:3000. The demo binds to loopback only.

## Cloudflare

```sh
npm install
npm run deploy
```

Authenticate Wrangler with your Cloudflare account first. This deploys the synthetic static dashboard only. No real financial data should be deployed until server authentication and storage controls are implemented.

## Architecture and roadmap

See [architecture](docs/ARCHITECTURE.md) and [security](docs/SECURITY.md). AI agents should read [AGENTS.md](AGENTS.md).

MIT license.
