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

## Auth and Multi-Surface Asset Management

The MVP should stay local-first and should not overbuild hosted deletion semantics before the community has reviewed the trust model. Hosted or multi-user OpenLOS introduces harder asset-management questions:

- Who can delete a letter, draft, frozen version, request, endorsement, signature, or export record.
- Who can revoke an endorsement, and whether revocation means hiding, detaching, expiring, or preserving the original audit context.
- Whether supporters can self-manage prior endorsements without giving candidate-side users surprising control over supporter records.
- Whether candidate-side deletion should hide endorsement audit records, preserve them, or use a privacy-preserving tombstone.
- How deletes should behave across the local app, hosted app, exported PDF/DOCX files, emailed documents, downloaded files, and tunnel-based access.
- Whether deletion should become archive/soft-delete instead of hard-delete once multiple users or hosted surfaces exist.
- Whether contributors should help design a safe authentication and authorization model before hosted mode is accepted.

Community contribution is explicitly requested on:

- Signer/supporter self-service revocation.
- Local vs hosted deletion semantics.
- Soft delete vs hard delete.
- Audit trail expectations.
- Privacy-preserving deletion UX.
- Multi-user/auth model design.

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
