# Design system

Goal: calm, clear financial analysis, not a trading terminal. Current implementation is plain CSS in src/style.css; future component libraries require a deliberate decision.

Use semantic theme tokens for background, panel, text, muted, border and accent. Support light/dark and responsive layout. Use system typography, tabular figures, clear hierarchy and restrained accent colors. Never encode income, refunds or errors by color alone. Always show currency; explain net spending and distinguish repayments.

Components: overview metrics, account/period filters, category bars, searchable transaction table, import review (planned). Each new component specifies props, states, keyboard behavior and accessible name. Include loading, empty, error, partial and success states where applicable. Maintain visible focus, meaningful labels, semantic tables and WCAG 2.2 AA contrast as a target. Verify narrow widths and keyboard-only interaction. No fabricated financial insights or private data in demos.

For future UI contracts, document inputs, outputs, invariants and states; evaluate ui-pact integration explicitly rather than assuming it exists.

Import review handoff: labelled preview-ID form, loading and error feedback, account and statement period, exact row IDs and evidence, duplicate group display, explicit warning acknowledgements and human approval. Loading a new preview resets prior approvals. Browser accessibility testing remains pending.

Connected builds render only persisted records and account-specific metrics, never demo fixtures. Access mode connects automatically; self-hosted mode requires an in-memory human token. Default period is all time. Incomplete or failed loads suppress totals; the 500-row cap remains. Import approval refreshes the main table. Public static demo remains independent.
