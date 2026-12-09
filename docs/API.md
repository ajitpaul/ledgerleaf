# Import service boundary

Internal service only. No HTTP routes or authentication provider are enabled. The transport must derive Principal from verified credentials, never request JSON or caller-supplied headers. Agent tokens may have transactions:import but must never receive transactions:approve or human channel. A trusted browser session and explicit review interaction must be used for approval; future cookie transports require CSRF protection.

Preview validates the proposal, checks account ownership and settlement currency, stores a cloned server-side snapshot for 15 minutes, and returns ID, digest, reconciliation and duplicate warnings. Approval accepts only ID, digest and explicit warning acknowledgements. The stored snapshot, not a resubmitted statement, is written. Mismatches block commit. Exact retries are idempotent while valid.

The bounded in-memory review store is development-only; use durable owner-scoped storage with expiry and cleanup before distributed deployment. Cross-statement overlap detection, fingerprint provenance, request size/rate limits, authentication, browser UI and HTTP/MCP transports remain production blockers. Do not expose the service to real data yet.
