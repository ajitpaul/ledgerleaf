# ADR 0003: Fetch-compatible HTTP boundary

Status: accepted for initial implementation.

Use a small dependency-injected Request/Response handler rather than introducing a routing dependency immediately. Both Workers and Node can adapt Fetch semantics. Authentication is mandatory for private routes and is supplied by the deployment runtime; no default permissive verifier exists. Bearer-only credentials avoid implicit cookie authorization. This is not a deployed API or an OAuth implementation. Revisit Hono when routing complexity warrants it.
