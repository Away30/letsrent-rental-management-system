# Rental Management System Design

Date: 2026-04-24
Project Type: Take-home assignment
Primary Goal: Deliver a small but complete cloud-based rental management system that demonstrates clear relational modeling, backend API design, frontend usability, Dockerized local setup, CI/CD automation, and GCP deployment with Cloud SQL.

## 1. Scope and Product Direction

This project is intentionally scoped as a minimal but production-shaped management system rather than a feature-rich product. The target is to prove engineering judgment, not to maximize feature count.

Included in scope:

- View properties
- Create tenants
- Assign a tenant to a lease
- Update entity status
- Backend API
- Frontend UI
- Dockerized local setup
- CI/CD pipeline with lint, build, and staging deployment
- Deployment to GCP
- Cloud SQL integration

Explicitly out of scope:

- Authentication and authorization
- Payments
- File uploads
- Multi-tenant tenancy in the SaaS sense
- Multi-tenant occupancy in one lease
- Complex role-based access control
- Approval workflows
- Accounting or reporting modules

The system will be a single management console for one operator. This keeps the workflow focused on the required business loop and avoids engineering noise that does not materially improve the take-home evaluation.

## 2. Recommended Architecture

Recommended stack:

- Frontend: Next.js
- Backend: NestJS
- Database: PostgreSQL
- Local orchestration: Docker Compose
- Cloud deployment: GCP Cloud Run + Cloud SQL
- CI/CD: GitHub Actions

Rationale:

- Next.js provides a fast path to a clean admin UI.
- NestJS makes the backend API boundary explicit, which is helpful for a take-home that specifically asks for a backend API rather than an implicit full-stack page app.
- PostgreSQL fits the relational modeling requirement and maps naturally to Cloud SQL.
- Cloud Run reduces infrastructure overhead while still showing real cloud deployment experience.

## 3. Data Model

The system uses three core entities:

- `Property`
- `Tenant`
- `Lease`

### 3.1 Relationships

- One `Property` has many `Lease` records.
- One `Tenant` has many `Lease` records over time.
- One `Lease` belongs to exactly one `Property`.
- One `Lease` belongs to exactly one `Tenant`.

This gives the required one-to-many relationship and supports the minimum workflow without over-modeling the domain.

### 3.2 Property

Purpose:
Represents a rentable unit managed by the system.

Suggested fields:

- `id`
- `name`
- `address_line1`
- `city`
- `state`
- `postal_code`
- `status` with allowed values:
  - `AVAILABLE`
  - `LEASED`
  - `INACTIVE`
- `created_at`
- `updated_at`

### 3.3 Tenant

Purpose:
Represents the renter who can be assigned to one or more leases over time.

Suggested fields:

- `id`
- `first_name`
- `last_name`
- `email`
- `phone`
- `status` with allowed values:
  - `ACTIVE`
  - `INACTIVE`
- `created_at`
- `updated_at`

Constraint:

- `email` should be unique.

### 3.4 Lease

Purpose:
Represents the contract-like relationship between a property and a tenant.

Suggested fields:

- `id`
- `property_id`
- `tenant_id`
- `start_date`
- `end_date`
- `monthly_rent`
- `status` with allowed values:
  - `PENDING`
  - `ACTIVE`
  - `ENDED`
  - `CANCELLED`
- `created_at`
- `updated_at`

Constraints:

- `property_id` is a foreign key to `properties.id`
- `tenant_id` is a foreign key to `tenants.id`
- `start_date` must be less than or equal to `end_date`
- `monthly_rent` must be greater than zero

### 3.5 Business Rules

- A property may have multiple leases historically.
- A property may not have more than one `ACTIVE` lease at the same time.
- When a lease becomes `ACTIVE`, the linked property should become `LEASED`.
- When a lease becomes `ENDED` or `CANCELLED`, and no other active lease exists for that property, the property should become `AVAILABLE`.

For this take-home, the single-active-lease rule will be enforced in application logic rather than through advanced database constraints. This keeps the implementation understandable and appropriately scoped.

## 4. API Design

The backend will expose a REST API with JSON request and response bodies.

### 4.1 Properties

- `GET /properties`
  - Returns the property list
  - Supports optional status filtering

- `GET /properties/:id`
  - Returns one property
  - Includes current active lease summary and lease history summary

- `PATCH /properties/:id/status`
  - Updates the property status

### 4.2 Tenants

- `GET /tenants`
  - Returns the tenant list

- `POST /tenants`
  - Creates a tenant

- `PATCH /tenants/:id/status`
  - Updates the tenant status

### 4.3 Leases

- `GET /leases`
  - Returns the lease list
  - Supports optional status filtering

- `POST /leases`
  - Creates a lease and links a tenant to a property

- `PATCH /leases/:id/status`
  - Updates lease status

### 4.4 API Validation Rules

Lease creation must validate:

- `property_id` exists
- `tenant_id` exists
- the property does not already have an `ACTIVE` lease
- `start_date <= end_date`
- `monthly_rent > 0`

The backend owns business state transitions so the frontend stays thinner and less error-prone.

## 5. Frontend Design

The frontend is a compact internal admin console, not a marketing site. The UI should prioritize clarity, short task paths, and visible state.

### 5.1 Pages

- `/properties`
  - Property table
  - Status filter
  - Visible lease summary where relevant

- `/properties/[id]`
  - Property details
  - Lease history
  - Current tenant and rent summary if the property is leased

- `/tenants`
  - Tenant list
  - Create tenant form
  - Tenant status update actions

- `/leases`
  - Lease list
  - Create lease form
  - Lease status update actions

### 5.2 Interaction Principles

- Use tables for management views
- Use inline form sections or modals for creation flows
- Use badges and select controls for status changes
- Use toast notifications for success and error feedback
- Keep workflows visible on one screen where possible

### 5.3 Seed Data Strategy

Properties should be seeded for local and staging environments so the system demonstrates the required flows immediately. This avoids an empty first-run experience and lets the project focus on tenant and lease workflows, which are the assignment’s core functional requirements.

## 6. Error Handling

The backend should return structured error responses with:

- `code`
- `message`
- `details`

Expected error classes:

- `400 Bad Request`
  - invalid input
  - invalid date range
  - invalid rent amount

- `404 Not Found`
  - property, tenant, or lease not found

- `409 Conflict`
  - property already has an active lease

- `500 Internal Server Error`
  - unexpected service or database failure

Frontend handling:

- field-level validation messages for form problems
- clear toast feedback for business-rule conflicts
- generic retryable error messaging for unexpected failures

## 7. Testing Strategy

Testing should focus on the logic most likely to fail or most important to demonstrate sound engineering judgment.

### 7.1 Backend Unit Tests

Cover:

- lease creation validation
- property status synchronization
- invalid status transitions where applicable

### 7.2 Backend Integration Tests

Cover:

- create tenant API
- create lease API
- update lease status and verify property status changes
- reject multiple active leases for one property

### 7.3 Frontend Tests

Cover the most important user-facing paths:

- tenant creation form submission
- lease creation form success and failure handling

If time becomes constrained, backend logic coverage takes priority over broad frontend test coverage because the relational workflow and state transitions are the highest-value correctness risks in this project.

## 8. Local Development and Docker

The project should run locally with Docker Compose.

Services:

- `frontend`
- `backend`
- `postgres`

Goals:

- one command startup
- reproducible local environment
- database migration support
- easy reviewer onboarding

Recommended root file:

- `docker-compose.yml`

Each application should have its own Dockerfile.

## 9. CI/CD

GitHub Actions will provide two main workflows.

### 9.1 CI Workflow

Trigger:

- push
- pull request

Steps:

- install dependencies
- lint
- build
- run tests

### 9.2 CD Workflow

Trigger:

- push to `main`, or manual trigger if preferred during setup

Steps:

- build frontend and backend container images
- push images to Artifact Registry
- deploy frontend and backend to Cloud Run staging services
- configure backend runtime with Cloud SQL connection and required environment variables

This directly satisfies the assignment requirement for lint, build, and deploy-to-staging automation.

## 10. GCP Deployment

Minimal cloud resources:

- Cloud Run service for frontend
- Cloud Run service for backend
- Cloud SQL for PostgreSQL
- Artifact Registry for container images

Deployment model:

- backend connects to Cloud SQL
- frontend talks to backend through an environment-configured API base URL
- staging exposes a usable frontend URL and a reachable backend API URL

Migration and initialization:

- run migrations during deployment or startup in a controlled way
- include a small seed dataset for properties so the staging environment is demo-ready

## 11. Repository Structure

Expected structure:

```text
take-home/
  frontend/
  backend/
  docker-compose.yml
  .github/workflows/
    ci.yml
    cd.yml
  docs/
    superpowers/specs/
      2026-04-24-rental-management-system-design.md
```

## 12. Acceptance Criteria

Local acceptance:

- Docker-based local startup works
- properties can be viewed
- tenants can be created
- leases can be created linking tenants to properties
- status updates work and property state stays consistent

Staging acceptance:

- frontend staging URL is reachable
- backend staging API is reachable
- backend is connected to Cloud SQL
- CI/CD runs lint, build, and deployment automatically

## 13. Key Trade-offs

Chosen simplifications:

- no authentication
- no landlord or property manager entity in the first version
- no full CRUD for every field of every entity
- no support for multiple tenants on one lease

Why these choices are correct for this assignment:

- they reduce scope without weakening the required workflow
- they keep the relational model clear
- they preserve time for deployment and CI/CD, which are explicitly graded
- they avoid building features that look large but do not materially improve evaluation quality

## 14. Implementation Direction

The next phase should create an implementation plan that preserves this scope and builds the project in vertical slices:

1. project scaffolding and local runtime
2. database schema and migrations
3. backend API and business rules
4. frontend pages and forms
5. Docker setup
6. CI/CD and GCP deployment
7. final verification and staging handoff
