# OpenLOS Roadmap

OpenLOS is starting as a focused local-first product foundation. The roadmap favors provenance, supporter agency, and export quality over platform breadth.

## MVP

- Next.js application shell with calm document-centric navigation.
- Editable letter draft screens.
- Freeze confirmation flow.
- Immutable `LetterVersion` data model with version number, frozen timestamp, and content hash.
- Tokenized endorsement request model.
- Supporter review and endorsement form skeleton.
- Endorsement status display including expired endorsements.
- PDF and DOCX export service boundaries.
- Export preview with visible provenance metadata.
- SQLite and Prisma persistence foundation.
- Optional SMTP email service with safe local logging transport.
- Docker and Docker Compose local runtime.

## Near-Term

- Replace mock data with Prisma-backed CRUD flows.
- Add migrations and seed data.
- Implement actual freeze action and content hashing.
- Implement token generation and request lifecycle transitions.
- Add server actions or route handlers for draft saves, freeze, request send, and endorsement submit.
- Generate real DOCX downloads.
- Wire Playwright-based PDF generation.
- Add lightweight unit tests for trust rules and export metadata.
- Add accessibility pass for signer review and modal flows.
- Add import/export backup for local-first portability.

## Later

- Local encrypted database option.
- Signer revocation workflow.
- Supporter identity verification options without turning the project into enterprise HR software.
- Multiple letter projects and archived versions.
- Richer document editor with change history.
- Offline-capable local app packaging.
- Optional hosted collaboration mode if the community decides it does not compromise the project.
- Community-maintained templates for different professional contexts.

## Community Questions

- Should endorsements expire, degrade visually, or remain visible as expired?
- Should the project ever support legal e-signature workflows?
- How should signer revocation work?
- What metadata should be visible in exported documents?
- Should the project remain local-first or support hosted collaboration?
- How should OpenLOS prevent impersonation, coercion, or misleading endorsements?
- What dependency/license policy should the project enforce?

## Explicit Non-Goals

- Billing.
- Authentication as a required MVP dependency.
- Teams, organizations, or enterprise administration.
- Analytics and growth instrumentation.
- Social feeds, follower systems, or public scoring.
- AI-generated recommendation writing.
- Recruiter dashboards.
- Hosted SaaS assumptions.
- Legal e-signature compliance claims.
- Blockchain, tokens, or web3 proof systems.
- Go code.
