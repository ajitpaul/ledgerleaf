# Standalone public demo deployment

## Decision
Build the recruiter-facing demo from a separate static entry point and deploy it using a dedicated assets-only Worker and first-level subdomain. Share deterministic financial calculation functions, not private workspace components or runtime configuration.

## Rationale
An authentication wall prevents recruiters from exploring the dashboard. Removing authentication on the connected application would expand its exposure. A static synthetic demo requires no persistence, secrets, database or API. A separate build boundary, exact deployment target, restricted response headers and default 404 behavior reduce accidental coupling. Keep the existing authenticated sandbox and its deployment commands unchanged.

## Consequences
The demo UI is intentionally separate from the connected workspace and must be maintained as an illustrative product experience. Changes to domain semantics remain shared. Hosting requires explicit live acceptance, and the portfolio must not link to the demo until it works signed out. See ../PUBLIC_DEMO.md.
