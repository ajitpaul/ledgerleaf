# Local synthetic API

Requires Node 22.13+ (node:sqlite), npm and a local terminal. Run npm install, then npm run build:server. Generate two independent credentials using openssl rand -hex 32, assign them to LEDGERLEAF_HUMAN_TOKEN and LEDGERLEAF_AGENT_TOKEN in your shell without committing or sharing them, then npm run start:server. The server binds to 127.0.0.1:3001 only. GET /api/health is public locally; other endpoints require the appropriate bearer token. A synthetic account demo-card is seeded. The database is data/demo.sqlite; migrations are tracked and previews persist across restart until expiry. Expired previews are removed on subsequent preview insertion, not by scheduled cleanup.

The agent token cannot approve. These are development credentials, not OAuth or proof of a human interaction; never expose this server through a tunnel or public network. Keep the existing static dashboard separate. This does not yet include a browser review UI, Docker API service, D1 runtime, production rate limits or real-data support.

Run npm run dev in a second terminal and open the Vite loopback URL. The development-only Local workspace connects using the human token held in page memory, previews a fixed synthetic statement and requires explicit approval before saving. It lists up to 500 records and suppresses potentially incomplete totals. Run npm run test:smoke with port 3001 free; it uses a temporary database and disposable credentials. No real-data support.

## Docker

Copy .env.example to .env and generate distinct tokens. Run docker compose up --build -d and open http://127.0.0.1:3000. The container listens on its internal network interface but Compose publishes only on host loopback. The connected UI and API share an origin. The named volume retains synthetic SQLite records across container replacement. Do not expose the container publicly. docker compose down -v deletes the database. The standalone static Dockerfile remains available.
