# Rental Management System

A small cloud-based rental management system built for the LetsRent take-home assignment.

## What it includes

- Relational PostgreSQL data model with `Property`, `Tenant`, and `Lease`
- One-to-many relationships from properties to leases and tenants to leases
- NestJS backend API
- Next.js frontend admin UI
- Dockerized local setup
- GitHub Actions CI/CD workflows
- GCP deployment workflow for Cloud Run + Cloud SQL

## Project structure

```text
backend/   NestJS API + Prisma schema
frontend/  Next.js admin UI
docs/      design spec and implementation plan
```

## Local development

1. Copy `.env.example` values if you want to run services outside Docker.
2. Start the full stack:

```bash
docker compose up --build
```

3. Open the app at [http://localhost:3000](http://localhost:3000)
4. API health check: [http://localhost:3001/health](http://localhost:3001/health)

## Useful commands

```bash
npm run lint
npm run build
npm run test
npm run prisma:generate --prefix backend
npm run prisma:push --prefix backend
npm run prisma:seed --prefix backend
```

## Main workflows

- `/properties` shows seeded properties and active tenant summaries
- `/tenants` creates tenants and updates tenant status
- `/leases` creates leases, prevents duplicate active leases, and keeps property status synchronized

## Verification

Run these before handing off the project:

```bash
npm run lint
npm run build
npm run test
docker compose up --build
```

Then confirm:

- `http://localhost:3000/properties` loads
- `http://localhost:3001/health` returns `{ "status": "ok" }`
- creating a tenant works
- creating a lease updates the linked property to `LEASED`
- ending or cancelling a lease returns the property to `AVAILABLE`

## CI/CD secrets

Configure these GitHub secrets before using the deploy workflow:

- `GCP_SA_KEY`
- `GCP_PROJECT_ID`
- `GCP_REGION`
- `GAR_REPOSITORY`
- `BACKEND_SERVICE`
- `FRONTEND_SERVICE`
- `CLOUD_SQL_CONNECTION_NAME`
- `DATABASE_URL`

## Deployment notes

The staging deploy workflow builds backend and frontend images, pushes them to Artifact Registry, deploys both services to Cloud Run, and attaches the backend service to Cloud SQL.
