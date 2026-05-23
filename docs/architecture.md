# OpenLOS Architecture

OpenLOS is a local-first Next.js application backed by SQLite through Prisma. The core workflow is persistence-backed: multiple letters, drafts, frozen versions, supporter requests, endorsements, export records, and audit events are stored in the local database.

## System Diagram

```mermaid
flowchart LR
  Browser["Candidate local browser"] --> App["Next.js app"]
  App --> Drafting["Draft editing"]
  Drafting --> Database["SQLite database"]
  Drafting --> Freeze["Freeze immutable version"]
  Freeze --> Database
  Database --> Frozen["Frozen version"]
  Frozen --> Request["Supporter request"]
  Request --> Email["Optional SMTP"]
  Request --> Link["Manual request link"]
  Email --> Link
  Link --> Capture["Supporter endorsement"]
  Capture --> Database
  Frozen --> Export["Export engine"]
  Capture --> Export
  Export --> Printable["Printable PDF view"]
  Export --> DOCX["DOCX download"]
  Export --> Footer["Provenance block"]
```

## Application Layers

- `app/` contains Next.js routes, route handlers, and server actions.
- `components/` contains shared layout, document, form, and shadcn-style UI primitives.
- `lib/db.ts` initializes Prisma.
- `lib/openlos-data.ts` centralizes Prisma-backed read models for pages and exports.
- `lib/email/` isolates Nodemailer setup and request email templates.
- `lib/export/` isolates printable HTML, DOCX, and provenance metadata boundaries.
- `prisma/schema.prisma` and `prisma/migrations/` define the SQLite data model.

## Letter Version Lineage

The persistence model is explicit about local files:

```text
Letter
 -> active editable Draft
 -> Frozen Version v1
 -> Frozen Version v2
 -> Frozen Version v3
```

`LetterDraft` belongs to exactly one `Letter`. `LetterVersion` also belongs to exactly one `Letter`, and endorsements, requests, and export records attach to a specific frozen version. A draft can record `sourceVersionId` when it is created from a frozen version, but that source version remains immutable and keeps its endorsements and exports.

Global "current letter" shortcuts should not be used for save, freeze, request, or export behavior. Routes either browse all letters or operate on an explicit `letterId`/`versionId`.

## SQLite Paths

Local npm development uses:

```env
DATABASE_URL="file:./dev.db"
```

Docker uses:

```env
DATABASE_URL="file:/data/openlos.db"
```

Prisma resolves relative SQLite paths from the Prisma schema directory. `file:./dev.db` resolves to `prisma/dev.db`; `file:./prisma/dev.db` can resolve to `prisma/prisma/dev.db` and should be avoided.

## Trust Rules

1. Multiple letters can coexist in the same local SQLite database.
2. Drafts are editable and saved locally under one letter.
3. Frozen versions are immutable content snapshots under that same letter.
4. Endorsements attach only to a frozen version.
5. Creating a draft from a frozen version does not mutate the frozen version or move its endorsements.
6. If a letter is edited after freezing, the edited content needs a new frozen version.
7. Supporter request links refer to the exact frozen version.
8. Request links automatically expire after 3 months.
9. Supporters choose endorsement validity from 14 days to 1 year.
10. Expired endorsements are not active.
11. Expired endorsements remain visible as expired rather than disappearing.
12. The app does not claim legal e-signature compliance.
13. Exported documents clearly show provenance metadata for the specific frozen version.
