# OpenLOS

OpenLOS means **Open Letter of Support**.

OpenLOS is an open-source, local-first tool for creating a reusable professional Letter of Support or endorsement, freezing immutable versions of that letter, sending endorsement requests to peers or references, collecting endorsements, and exporting the final artifact as PDF or DOCX with provenance metadata.

The project exists because the job market is noisy, recommendation requests are repetitive, and supporters cannot realistically write custom letters for every person they believe in. OpenLOS reduces supporter burden without reducing authenticity: a candidate writes a professional support statement, freezes it into a specific version, and asks people who know their work whether they stand behind that exact version.

## MVP Flow

1. Candidate creates and edits a draft letter.
2. Candidate freezes the draft into an immutable version.
3. OpenLOS records version number, frozen timestamp, content hash, and status.
4. Candidate sends endorsement requests by email.
5. Supporter opens a tokenized review link.
6. Supporter reviews the frozen letter and provides attestation details.
7. OpenLOS records the endorsement against that exact frozen version.
8. Candidate reviews endorsement status.
9. Candidate exports PDF or DOCX with visible provenance metadata.

## Local-First Status

The current foundation is designed for local development first. SQLite is the MVP persistence layer, and Docker Compose mounts a local data volume for the database. There are no required external services for first boot. SMTP is optional; without SMTP configuration, the email service uses a safe logging transport.

## Warning

OpenLOS records attestations and endorsements. It is **not legal e-signature software** and does not claim compliance with legal e-signature frameworks.

## Non-Goals

- Billing
- Authentication
- Teams or organizations
- Analytics
- Social feeds
- AI writing
- Recruiter dashboards
- Hosted SaaS assumptions
- Legal e-signature compliance
- Web3 or blockchain proofs
- Go code

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui-style primitives using Radix UI
- SQLite
- Prisma
- Nodemailer
- signature_pad
- docx
- Playwright-oriented PDF export boundary

## Development

Copy the environment template:

```bash
cp .env.example .env
```

Install dependencies:

```bash
npm install
```

Generate the Prisma client:

```bash
npm run prisma:generate
```

Start the development server:

```bash
npm run dev
```

Run validation:

```bash
npm run typecheck
npm run lint
npm run build
```

## Environment Variables

`.env.example` includes:

- `DATABASE_URL`
- `APP_BASE_URL`
- `OPENLOS_HOST_PORT`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

For local npm development, the default SQLite database path is `prisma/dev.db`.

## Docker

Build the image:

```bash
docker build -t openlos:local .
```

Run with Docker Compose:

```bash
cp .env.example .env
docker compose up --build
```

The app is exposed on `http://localhost:3000` by default. If port 3000 is occupied, run with `OPENLOS_HOST_PORT=3001 docker-compose up --build` and open `http://localhost:3001`.

Docker Compose persists SQLite data in the named volume `openlos-sqlite`, mounted at `/data` in the container. The container default database URL is `file:/data/openlos.db`.

## Current Project Status

This repository is a 0 to 1 production-development foundation. It includes the application shell, route skeleton, local mock data, Prisma schema, service boundaries, Docker support, and core project documentation. Persistence, real request submission, migrations, export downloads, and durable test coverage are follow-up work.

## Project Links

- GitHub placeholder: `https://github.com/placeholder/openlos`
- Philosophy: [docs/philosophy.md](docs/philosophy.md)
- Roadmap: [ROADMAP.md](ROADMAP.md)

## License

Apache-2.0.

Copyright 2026 Gregory Kulp
