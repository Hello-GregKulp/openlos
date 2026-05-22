# OpenLOS Architecture

OpenLOS begins as a local-first Next.js application backed by SQLite through Prisma. The first pass uses mock data in the UI while the schema and service boundaries prepare for persistence.

## System Diagram

```mermaid
flowchart LR
  Browser["Candidate local browser"] --> App["Next.js app"]
  App --> Drafting["Letter drafting"]
  Drafting --> Freeze["Freeze and versioning"]
  Freeze --> Database["SQLite database"]
  Database --> Frozen["Frozen letter version"]
  Frozen --> Email["Email invite service"]
  Email --> Link["Signer review link"]
  Link --> Capture["Endorsement capture"]
  Capture --> Database
  Frozen --> Export["Export engine"]
  Capture --> Export
  Export --> PDF["PDF output"]
  Export --> DOCX["DOCX output"]
  Export --> Footer["Provenance footer"]
```

## Application Layers

- `app/` contains Next.js routes and page-level UI.
- `components/` contains shared layout, document, form, and shadcn-style UI primitives.
- `lib/mock-data.ts` provides local data for the first UI pass.
- `lib/db.ts` initializes Prisma for future persistence-backed flows.
- `lib/email/` isolates Nodemailer setup and request email templates.
- `lib/export/` isolates PDF, DOCX, and provenance metadata boundaries.
- `prisma/schema.prisma` defines the SQLite data model.

## Trust Rules

1. Drafts are editable.
2. Frozen versions are immutable.
3. Endorsements attach only to a frozen version.
4. If a letter is edited after freezing, that creates or requires a new version.
5. Pending signature links refer to the exact frozen version.
6. Expired endorsements are not active.
7. Expired endorsements may render faded or expired rather than disappearing.
8. The app does not claim legal e-signature compliance.
9. Exported documents clearly show provenance metadata.
