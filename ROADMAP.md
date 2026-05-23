# OpenLOS Roadmap

OpenLOS is a focused local-first product foundation. The roadmap favors provenance, supporter agency, durable local persistence, and export quality over platform breadth.

## MVP

- Calm document-first application shell.
- Minimal Home page with local status and primary document actions.
- Durable SQLite-backed draft saving through Prisma.
- Immutable `LetterVersion` data model with version number, frozen timestamp, and content hash.
- Tokenized supporter request model with automatic 3-month request expiration.
- Optional SMTP email sending with manual request links when SMTP is unavailable.
- Supporter review and endorsement submission against frozen versions.
- Supporter-controlled endorsement validity from 14 days to 1 year, defaulting to 3 months.
- Endorsement status display including active and expired endorsements.
- Real DOCX export generation with visible provenance metadata.
- Printable artifact view as the current PDF fallback.
- Docker and Docker Compose local runtime with SQLite volume persistence.
- README guidance for APP_BASE_URL, SMTP, Cloudflare Tunnel, Docker, and contributors.

## Near-Term

- Add focused tests for draft save, freeze, request expiration, endorsement expiration bounds, and export routes.
- Add Playwright browser packaging or configuration for direct PDF downloads.
- Add one-click Cloudflare Tunnel management outside Docker, including install detection, temporary tunnel lifecycle, and auto-stop timers.
- Add an optional Docker Compose cloudflared sidecar for operators who want tunnel management outside the main app container.
- Improve local backup/import for SQLite artifacts.
- Add supporter revocation workflow without becoming legal e-signature software.
- Add accessibility pass for supporter review and modal flows.
- Improve error handling for unavailable databases and failed migrations.
- Add optional seed/demo command separate from production local data.

## Later

- Local encrypted database option.
- Multiple letter projects and archived versions.
- Richer document editor with change history.
- Offline-capable local app packaging.
- Supporter identity verification options that do not turn OpenLOS into enterprise HR tooling.
- Optional hosted collaboration mode only if the community decides it does not compromise local-first direction.
- Community-maintained templates for different professional contexts.
- Formal export template improvements, including configurable letterhead, refined table pagination, and richer provenance verification copy.
- Optional uploaded signature image cleanup tools such as crop, white-background removal, and contrast adjustment.

## Explicitly Avoided For Now

- Social graph mechanics.
- Followers.
- Public endorsement scoring.
- AI-generated endorsements.
- Engagement metrics.
- Recruiter analytics.
- Blockchain, tokens, or web3 proof systems.
- Enterprise HR workflows.
- Legal e-signature compliance positioning.
- Hosted SaaS assumptions as the default product path.
- Go code.

## Community Questions

- How should supporter revocation work while preserving artifact history?
- What provenance metadata should be visible by default in exported documents?
- Should OpenLOS remain strictly local-first or support carefully scoped hosted collaboration?
- How should OpenLOS prevent impersonation, coercion, or misleading endorsements?
- What dependency/license policy should the project enforce?

## Explicit Non-Goals

- Billing.
- Authentication as a required MVP dependency.
- Teams, organizations, or enterprise administration.
- Analytics and growth instrumentation.
- Social feeds, follower systems, or public scoring.
- AI-generated recommendation writing or endorsements.
- Recruiter dashboards.
- Hosted SaaS assumptions.
- Legal e-signature compliance claims.
- Blockchain, tokens, or web3 proof systems.
- Go code.
