# Rental Management System

A small cloud-based Rental Management System built for the LetsRent take-home assignment.

## Overview

This project implements the required rental workflow with a deliberately small scope:

- view properties
- create tenants
- assign a tenant to a lease
- update property, tenant, and lease status

The goal is not to build a large product. The goal is to show clear relational modeling, a clean backend API, a usable frontend, Dockerized local setup, and a realistic path to GCP staging deployment.

## Tech stack

- Frontend: Next.js, React, TypeScript
- Backend: NestJS, TypeScript
- Database: PostgreSQL with Prisma ORM
- Local environment: Docker Compose
- CI/CD: GitHub Actions
- Cloud target: GCP Cloud Run + Cloud SQL + Artifact Registry

## Architecture

The repository is split into two applications:

- `frontend/` - admin UI for properties, tenants, and leases
- `backend/` - REST API and business rules

Core entities:

- `Property`
- `Tenant`
- `Lease`

Key relationships:

- one `Property` to many `Lease` records
- one `Tenant` to many `Lease` records over time

Key business rule:

- a property cannot have more than one `ACTIVE` lease at the same time
- when a lease becomes `ACTIVE`, the linked property becomes `LEASED`
- when an active lease is ended or cancelled, the property returns to `AVAILABLE`

## Repository structure

```text
backend/   NestJS API, Prisma schema, seed data, tests
frontend/  Next.js admin UI, component tests
docs/      design spec and implementation plan
```

## Main user flows

- `/properties`
  - view seeded properties
  - inspect current occupancy
  - open property detail pages

- `/tenants`
  - create tenants
  - update tenant status

- `/leases`
  - create leases
  - update lease status
  - enforce single active lease per property

## API summary

- `GET /health`
- `GET /properties`
- `GET /properties/:id`
- `PATCH /properties/:id/status`
- `GET /tenants`
- `POST /tenants`
- `PATCH /tenants/:id/status`
- `GET /leases`
- `POST /leases`
- `PATCH /leases/:id/status`

## Local development

### Option 1: Docker

```bash
docker compose up --build
```

Then open:

- frontend: [http://localhost:3000](http://localhost:3000)
- backend health endpoint: [http://localhost:3001/health](http://localhost:3001/health)

### Option 2: Run apps manually

Backend:

```bash
cd backend
npm ci
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run start:dev
```

Frontend:

```bash
cd frontend
npm ci
npm run dev
```

## Project commands

From the repository root:

```bash
npm run lint
npm run build
npm run test
```

Backend only:

```bash
npm run prisma:generate --prefix backend
npm run prisma:push --prefix backend
npm run prisma:seed --prefix backend
```

## Verification checklist

Code-level verification:

```bash
npm run build
npm run test
```

Manual workflow verification:

- open `/properties`
- create a tenant in `/tenants`
- create an active lease in `/leases`
- verify the linked property changes to `LEASED`
- end or cancel the lease
- verify the property changes back to `AVAILABLE`

## CI/CD

`/.github/workflows/ci.yml` runs:

- backend lint
- frontend lint
- backend tests
- backend e2e tests
- frontend tests
- backend build
- frontend build

`/.github/workflows/cd.yml` is set up to:

- build backend and frontend images
- push them to Artifact Registry
- deploy backend to Cloud Run
- deploy frontend to Cloud Run
- connect the backend to Cloud SQL

## Required GitHub secrets for deployment

- `GCP_SA_KEY`
- `GCP_PROJECT_ID`
- `GCP_REGION`
- `GAR_REPOSITORY`
- `BACKEND_SERVICE`
- `FRONTEND_SERVICE`
- `CLOUD_SQL_CONNECTION_NAME`
- `DATABASE_URL`

Recommended additional secret:

- `RUNTIME_SERVICE_ACCOUNT`
  - Cloud Run runtime service account email
  - helps avoid relying on the project's default compute service account for Cloud SQL access

## Notes on scope

To keep the take-home focused, this version intentionally does not include:

- authentication
- payments
- file uploads
- multi-tenant SaaS account management
- multi-tenant occupancy on a single lease
- complex RBAC

Those omissions are deliberate scope control, not missing core requirements.

## Submission notes

This repository contains the code, Docker setup, and CI/CD configuration required for the assignment. To complete the final submission package, the remaining external deliverables are:

- GitHub repository link
- GCP staging URL after secrets and cloud resources are configured
