# Re.wear Backend

RESTful API service for **Re.wear**, a secondhand fashion marketplace built with NestJS 12, TypeORM, PostgreSQL 16, Redis 7 / BullMQ, and Swagger OpenAPI.

- **Documentation index:** [docs/README.md](docs/README.md)
- **Submission package (`docs/submission_docs/`):** [Final Report (PDF)](docs/submission_docs/REPORT.PDF) · [Presentation](docs/submission_docs/REWEAR_Presentation.pptx) · [Demo Video](docs/submission_docs/VIDEO.TXT) · [SRS/SDD](docs/submission_docs/SRS_SDD.MD) · [Test Plan](docs/submission_docs/TEST_PLAN_AND_CASES.MD) · [UAT/SUS Report](docs/submission_docs/UAT_USABILITY_REPORT.MD) · [AI Log & Review](docs/submission_docs/AI_LOG.MD) · [Quality Reports](docs/submission_docs/quality_reports/) · [DB Dump](docs/submission_docs/database/dump.sql)
- **Live Staging:** [Frontend (Vercel)](https://rewear-fe-bice.vercel.app) · [API Docs (Swagger)](https://13-212-149-134.sslip.io/api/docs)

---

## Prerequisites

- **Node.js:** `24` LTS (see [`.nvmrc`](.nvmrc))
- **Package manager:** `pnpm@11.22.0`
- **Services:** PostgreSQL 16 and Redis 7 (defined in [`docker-compose.yml`](docker-compose.yml))

---

## Setup

```bash
pnpm install
cp .env.example .env
docker compose up -d --wait db redis
```

> For local PostgreSQL without TLS, set `DB_SSL=false` in `.env` (TLS stays enabled when `DB_SSL=true`).

---

## Running the App

```bash
# development
pnpm start:dev

# production
pnpm build
pnpm start:prod
```

---

## Database Seeding

Populate the configured development database with demo users, shops, categories, products, addresses, pickup locations, and sample orders:

```bash
pnpm seed          # initial seed + GHN pickup sync
pnpm seed:reset    # reset non-auth tables and re-seed
```

The CLI prints the generated demo accounts and password after seeding completes.

---

## Testing & Quality Checks

```bash
# lint, formatting, typecheck, and build
pnpm check

# unit tests (Jest, no database required)
pnpm test:unit

# core payment policy/protocol/worker tests (Node.js 24 test runner)
pnpm test:payment:core

# full unit, integration, and HTTP E2E suites (requires a dedicated test DB)
DB_NAME=rewear_test pnpm test

# code coverage report
DB_NAME=rewear_test pnpm test:cov

# API load test with k6 (defaults to http://127.0.0.1:5001)
pnpm test:load
```

> Integration and E2E suites require `DB_NAME` to match `rewear*_test` (e.g. `rewear_test`) to prevent accidental writes to the development database.
