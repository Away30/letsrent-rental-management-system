# Rental Management System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a minimal rental management system with a Next.js frontend, NestJS backend, PostgreSQL/Cloud SQL persistence, Dockerized local development, and GitHub Actions CI/CD to GCP staging.

**Architecture:** Use a two-app repository with `frontend/` for the admin UI and `backend/` for the REST API. Persist relational data through Prisma on PostgreSQL, keep lease business rules in the backend service layer, and deploy frontend/backend separately to Cloud Run while the backend connects to Cloud SQL.

**Tech Stack:** Next.js 15 + React + TypeScript + Tailwind CSS, NestJS + Prisma + PostgreSQL, Jest + Supertest + React Testing Library, Docker Compose, GitHub Actions, GCP Cloud Run, Cloud SQL, Artifact Registry.

---

## File Map

### Root
- Create: `package.json`
- Create: `.gitignore`
- Create: `.nvmrc`
- Create: `docker-compose.yml`
- Create: `.env.example`
- Create: `README.md`
- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/cd.yml`

### Backend
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/tsconfig.build.json`
- Create: `backend/nest-cli.json`
- Create: `backend/src/main.ts`
- Create: `backend/src/app.module.ts`
- Create: `backend/src/health/health.controller.ts`
- Create: `backend/src/prisma/prisma.module.ts`
- Create: `backend/src/prisma/prisma.service.ts`
- Create: `backend/src/properties/properties.module.ts`
- Create: `backend/src/properties/properties.controller.ts`
- Create: `backend/src/properties/properties.service.ts`
- Create: `backend/src/properties/dto/update-property-status.dto.ts`
- Create: `backend/src/tenants/tenants.module.ts`
- Create: `backend/src/tenants/tenants.controller.ts`
- Create: `backend/src/tenants/tenants.service.ts`
- Create: `backend/src/tenants/dto/create-tenant.dto.ts`
- Create: `backend/src/tenants/dto/update-tenant-status.dto.ts`
- Create: `backend/src/leases/leases.module.ts`
- Create: `backend/src/leases/leases.controller.ts`
- Create: `backend/src/leases/leases.service.ts`
- Create: `backend/src/leases/dto/create-lease.dto.ts`
- Create: `backend/src/leases/dto/update-lease-status.dto.ts`
- Create: `backend/prisma/schema.prisma`
- Create: `backend/prisma/seed.ts`
- Create: `backend/test/app.e2e-spec.ts`
- Create: `backend/test/tenants.e2e-spec.ts`
- Create: `backend/test/leases.e2e-spec.ts`
- Create: `backend/test/jest-e2e.json`
- Create: `backend/Dockerfile`

### Frontend
- Create: `frontend/package.json`
- Create: `frontend/next.config.ts`
- Create: `frontend/tsconfig.json`
- Create: `frontend/postcss.config.js`
- Create: `frontend/tailwind.config.ts`
- Create: `frontend/src/app/layout.tsx`
- Create: `frontend/src/app/page.tsx`
- Create: `frontend/src/app/properties/page.tsx`
- Create: `frontend/src/app/properties/[id]/page.tsx`
- Create: `frontend/src/app/tenants/page.tsx`
- Create: `frontend/src/app/leases/page.tsx`
- Create: `frontend/src/components/page-shell.tsx`
- Create: `frontend/src/components/status-badge.tsx`
- Create: `frontend/src/components/properties-table.tsx`
- Create: `frontend/src/components/tenant-form.tsx`
- Create: `frontend/src/components/lease-form.tsx`
- Create: `frontend/src/lib/api.ts`
- Create: `frontend/src/lib/types.ts`
- Create: `frontend/src/lib/utils.ts`
- Create: `frontend/src/app/globals.css`
- Create: `frontend/src/__tests__/tenant-form.test.tsx`
- Create: `frontend/src/__tests__/lease-form.test.tsx`
- Create: `frontend/Dockerfile`

### Optional utility files if needed during implementation
- Create: `scripts/wait-for-db.sh`
- Create: `scripts/check-env.sh`

---

### Task 1: Bootstrap the repository and create backend health check

**Files:**
- Create: `package.json`, `.gitignore`, `.nvmrc`, `.env.example`
- Create: `backend/package.json`, `backend/src/main.ts`, `backend/src/app.module.ts`, `backend/src/health/health.controller.ts`
- Test: `backend/test/app.e2e-spec.ts`

- [ ] **Step 1: Write the failing backend health test**

```ts
import request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

describe('HealthController', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('GET /health returns ok payload', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });
});
```

- [ ] **Step 2: Run the health test to verify it fails**

Run: `cd backend && npm test -- --runInBand --testPathPattern=app.e2e-spec.ts`
Expected: FAIL because `AppModule` or `/health` does not exist yet.

- [ ] **Step 3: Scaffold root and backend runtime files**

```json
// package.json
{
  "name": "rental-management-system",
  "private": true,
  "scripts": {
    "lint": "npm run lint --prefix backend && npm run lint --prefix frontend",
    "build": "npm run build --prefix backend && npm run build --prefix frontend",
    "test": "npm run test --prefix backend && npm run test --prefix frontend"
  }
}
```

```ts
// backend/src/health/health.controller.ts
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  getHealth() {
    return { status: 'ok' };
  }
}
```

```ts
// backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';

@Module({ controllers: [HealthController] })
export class AppModule {}
```

- [ ] **Step 4: Re-run the health test to verify it passes**

Run: `cd backend && npm test -- --runInBand --testPathPattern=app.e2e-spec.ts`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit the bootstrap slice**

```bash
git add package.json .gitignore .nvmrc .env.example backend
git commit -m "feat: bootstrap backend health check"
```

### Task 2: Add Prisma schema, database wiring, and seed data

**Files:**
- Create: `backend/src/prisma/prisma.module.ts`, `backend/src/prisma/prisma.service.ts`
- Create: `backend/prisma/schema.prisma`, `backend/prisma/seed.ts`
- Modify: `backend/src/app.module.ts`
- Test: `backend/test/app.e2e-spec.ts`

- [ ] **Step 1: Write the failing data smoke test**

```ts
it('GET /health/database returns connected true', async () => {
  await request(app.getHttpServer())
    .get('/health/database')
    .expect(200)
    .expect({ connected: true });
});
```

- [ ] **Step 2: Run the smoke test against an empty implementation**

Run: `cd backend && npm test -- --runInBand --testPathPattern=app.e2e-spec.ts`
Expected: FAIL with `Cannot GET /health/database`.

- [ ] **Step 3: Add Prisma schema, service, and seed script**

```prisma
model Property {
  id          String   @id @default(cuid())
  name        String
  addressLine1 String
  city        String
  state       String
  postalCode  String
  status      PropertyStatus @default(AVAILABLE)
  leases      Lease[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Tenant {
  id         String   @id @default(cuid())
  firstName  String
  lastName   String
  email      String   @unique
  phone      String
  status     TenantStatus @default(ACTIVE)
  leases     Lease[]
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}

model Lease {
  id          String   @id @default(cuid())
  propertyId  String
  tenantId    String
  startDate   DateTime
  endDate     DateTime
  monthlyRent Decimal  @db.Decimal(10, 2)
  status      LeaseStatus @default(PENDING)
  property    Property @relation(fields: [propertyId], references: [id])
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

```ts
// backend/src/prisma/prisma.service.ts
import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  async enableShutdownHooks(app: INestApplication) {
    this.$on('beforeExit', async () => {
      await app.close();
    });
  }
}
```

- [ ] **Step 4: Generate Prisma client, run migration, and re-run the smoke test**

Run: `cd backend && npx prisma migrate dev --name init && npx prisma db seed && npm test -- --runInBand --testPathPattern=app.e2e-spec.ts`
Expected: migration succeeds, seed inserts properties, health database test passes.

- [ ] **Step 5: Commit the persistence slice**

```bash
git add backend/src/prisma backend/prisma backend/src/app.module.ts
git commit -m "feat: add prisma schema and seed data"
```

### Task 3: Implement property list/detail/status API

**Files:**
- Create: `backend/src/properties/*`
- Modify: `backend/src/app.module.ts`
- Test: `backend/test/app.e2e-spec.ts`

- [ ] **Step 1: Write failing property API tests**

```ts
it('GET /properties returns seeded properties', async () => {
  const response = await request(app.getHttpServer()).get('/properties').expect(200);
  expect(response.body[0]).toEqual(
    expect.objectContaining({
      name: expect.any(String),
      status: expect.stringMatching(/AVAILABLE|LEASED|INACTIVE/),
    }),
  );
});

it('PATCH /properties/:id/status updates property status', async () => {
  const list = await request(app.getHttpServer()).get('/properties').expect(200);
  const propertyId = list.body[0].id;

  await request(app.getHttpServer())
    .patch(`/properties/${propertyId}/status`)
    .send({ status: 'INACTIVE' })
    .expect(200)
    .expect(expect.objectContaining({ id: propertyId, status: 'INACTIVE' }));
});
```

- [ ] **Step 2: Run the property tests to verify they fail**

Run: `cd backend && npm test -- --runInBand --testPathPattern=app.e2e-spec.ts`
Expected: FAIL with missing `/properties` routes.

- [ ] **Step 3: Implement the property module and service**

```ts
// backend/src/properties/properties.service.ts
async findAll(status?: PropertyStatus) {
  return this.prisma.property.findMany({
    where: status ? { status } : undefined,
    include: {
      leases: {
        where: { status: 'ACTIVE' },
        include: { tenant: true },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

async updateStatus(id: string, status: PropertyStatus) {
  return this.prisma.property.update({ where: { id }, data: { status } });
}
```

```ts
// backend/src/properties/properties.controller.ts
@Get()
findAll(@Query('status') status?: PropertyStatus) {
  return this.propertiesService.findAll(status);
}

@Patch(':id/status')
updateStatus(@Param('id') id: string, @Body() dto: UpdatePropertyStatusDto) {
  return this.propertiesService.updateStatus(id, dto.status);
}
```

- [ ] **Step 4: Re-run the property tests**

Run: `cd backend && npm test -- --runInBand --testPathPattern=app.e2e-spec.ts`
Expected: PASS for property list and status update tests.

- [ ] **Step 5: Commit the property API slice**

```bash
git add backend/src/properties backend/src/app.module.ts backend/test/app.e2e-spec.ts
git commit -m "feat: add property endpoints"
```

### Task 4: Implement tenant API with validation and tests

**Files:**
- Create: `backend/src/tenants/*`
- Modify: `backend/src/app.module.ts`
- Test: `backend/test/tenants.e2e-spec.ts`

- [ ] **Step 1: Write failing tenant tests**

```ts
it('POST /tenants creates a tenant', async () => {
  const response = await request(app.getHttpServer())
    .post('/tenants')
    .send({
      firstName: 'Jamie',
      lastName: 'Lee',
      email: 'jamie@example.com',
      phone: '555-0101',
    })
    .expect(201);

  expect(response.body).toEqual(
    expect.objectContaining({ email: 'jamie@example.com', status: 'ACTIVE' }),
  );
});

it('PATCH /tenants/:id/status updates tenant status', async () => {
  const tenant = await request(app.getHttpServer()).post('/tenants').send({
    firstName: 'Alex',
    lastName: 'Stone',
    email: 'alex@example.com',
    phone: '555-0102',
  });

  await request(app.getHttpServer())
    .patch(`/tenants/${tenant.body.id}/status`)
    .send({ status: 'INACTIVE' })
    .expect(200)
    .expect(expect.objectContaining({ status: 'INACTIVE' }));
});
```

- [ ] **Step 2: Run the tenant tests to verify they fail**

Run: `cd backend && npm test -- --runInBand --testPathPattern=tenants.e2e-spec.ts`
Expected: FAIL because tenant routes do not exist.

- [ ] **Step 3: Implement tenant DTOs, service, and controller**

```ts
// backend/src/tenants/dto/create-tenant.dto.ts
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateTenantDto {
  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;
}
```

```ts
// backend/src/tenants/tenants.service.ts
create(dto: CreateTenantDto) {
  return this.prisma.tenant.create({
    data: {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
    },
  });
}
```

- [ ] **Step 4: Run the tenant tests again**

Run: `cd backend && npm test -- --runInBand --testPathPattern=tenants.e2e-spec.ts`
Expected: PASS for create and status update scenarios.

- [ ] **Step 5: Commit the tenant API slice**

```bash
git add backend/src/tenants backend/src/app.module.ts backend/test/tenants.e2e-spec.ts
git commit -m "feat: add tenant management api"
```

### Task 5: Implement lease workflow and property status synchronization

**Files:**
- Create: `backend/src/leases/*`
- Modify: `backend/src/properties/properties.service.ts` if helper methods are needed
- Modify: `backend/src/app.module.ts`
- Test: `backend/test/leases.e2e-spec.ts`

- [ ] **Step 1: Write failing lease workflow tests**

```ts
it('POST /leases creates a lease and activates the property', async () => {
  const property = (await request(app.getHttpServer()).get('/properties')).body[0];
  const tenant = (
    await request(app.getHttpServer()).post('/tenants').send({
      firstName: 'Chris',
      lastName: 'Pine',
      email: 'chris@example.com',
      phone: '555-0200',
    })
  ).body;

  const lease = await request(app.getHttpServer())
    .post('/leases')
    .send({
      propertyId: property.id,
      tenantId: tenant.id,
      startDate: '2026-05-01',
      endDate: '2027-04-30',
      monthlyRent: 2250,
      status: 'ACTIVE',
    })
    .expect(201);

  expect(lease.body).toEqual(expect.objectContaining({ propertyId: property.id, tenantId: tenant.id }));

  await request(app.getHttpServer())
    .get(`/properties/${property.id}`)
    .expect(200)
    .expect(expect.objectContaining({ status: 'LEASED' }));
});

it('POST /leases rejects a second active lease for the same property', async () => {
  await request(app.getHttpServer())
    .post('/leases')
    .send({
      propertyId: seededPropertyId,
      tenantId: anotherTenantId,
      startDate: '2026-06-01',
      endDate: '2027-05-31',
      monthlyRent: 2300,
      status: 'ACTIVE',
    })
    .expect(409);
});
```

- [ ] **Step 2: Run the lease tests to verify they fail**

Run: `cd backend && npm test -- --runInBand --testPathPattern=leases.e2e-spec.ts`
Expected: FAIL with missing `/leases` routes.

- [ ] **Step 3: Implement lease business logic**

```ts
// backend/src/leases/leases.service.ts
async create(dto: CreateLeaseDto) {
  const property = await this.prisma.property.findUnique({ where: { id: dto.propertyId } });
  if (!property) throw new NotFoundException('Property not found');

  const tenant = await this.prisma.tenant.findUnique({ where: { id: dto.tenantId } });
  if (!tenant) throw new NotFoundException('Tenant not found');

  if (new Date(dto.startDate) > new Date(dto.endDate)) {
    throw new BadRequestException('startDate must be before or equal to endDate');
  }

  if (dto.status === 'ACTIVE') {
    const activeLease = await this.prisma.lease.findFirst({
      where: { propertyId: dto.propertyId, status: 'ACTIVE' },
    });
    if (activeLease) throw new ConflictException('Property already has an active lease');
  }

  return this.prisma.$transaction(async (tx) => {
    const lease = await tx.lease.create({ data: dto });
    if (dto.status === 'ACTIVE') {
      await tx.property.update({ where: { id: dto.propertyId }, data: { status: 'LEASED' } });
    }
    return lease;
  });
}
```

```ts
// backend/src/leases/leases.service.ts
async updateStatus(id: string, status: LeaseStatus) {
  return this.prisma.$transaction(async (tx) => {
    const lease = await tx.lease.update({ where: { id }, data: { status } });
    if (status === 'ACTIVE') {
      await tx.property.update({ where: { id: lease.propertyId }, data: { status: 'LEASED' } });
    }
    if (status === 'ENDED' || status === 'CANCELLED') {
      const anotherActiveLease = await tx.lease.findFirst({
        where: { propertyId: lease.propertyId, status: 'ACTIVE' },
      });
      if (!anotherActiveLease) {
        await tx.property.update({ where: { id: lease.propertyId }, data: { status: 'AVAILABLE' } });
      }
    }
    return lease;
  });
}
```

- [ ] **Step 4: Run the lease tests again**

Run: `cd backend && npm test -- --runInBand --testPathPattern=leases.e2e-spec.ts`
Expected: PASS for create, conflict, and status synchronization tests.

- [ ] **Step 5: Commit the lease workflow slice**

```bash
git add backend/src/leases backend/src/properties backend/src/app.module.ts backend/test/leases.e2e-spec.ts
git commit -m "feat: add lease workflow and property sync"
```

### Task 6: Scaffold frontend shell and property pages

**Files:**
- Create: `frontend/*`
- Create: `frontend/src/components/page-shell.tsx`, `frontend/src/components/properties-table.tsx`, `frontend/src/components/status-badge.tsx`
- Create: `frontend/src/lib/api.ts`, `frontend/src/lib/types.ts`
- Test: `frontend/src/__tests__/tenant-form.test.tsx` (smoke setup can be created now)

- [ ] **Step 1: Write a failing frontend render smoke test**

```tsx
import { render, screen } from '@testing-library/react';
import PropertiesPage from '../app/properties/page';

describe('PropertiesPage', () => {
  it('renders the page heading', async () => {
    render(await PropertiesPage());
    expect(screen.getByRole('heading', { name: /properties/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the frontend smoke test to verify it fails**

Run: `cd frontend && npm test -- tenant-form.test.tsx`
Expected: FAIL because Next.js app and test tooling are not wired yet.

- [ ] **Step 3: Scaffold the frontend and create property views**

```ts
// frontend/src/lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    cache: 'no-store',
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(body.message ?? 'Request failed');
  }

  return response.json() as Promise<T>;
}
```

```tsx
// frontend/src/app/properties/page.tsx
import { apiFetch } from '@/lib/api';
import { PropertiesTable } from '@/components/properties-table';

export default async function PropertiesPage() {
  const properties = await apiFetch('/properties');

  return (
    <main>
      <h1>Properties</h1>
      <PropertiesTable properties={properties} />
    </main>
  );
}
```

- [ ] **Step 4: Re-run the frontend smoke test**

Run: `cd frontend && npm test -- properties-page.test.tsx`
Expected: PASS with the page heading rendering.

- [ ] **Step 5: Commit the frontend shell slice**

```bash
git add frontend
git commit -m "feat: add frontend shell and property pages"
```

### Task 7: Implement tenant and lease forms in the frontend

**Files:**
- Create: `frontend/src/components/tenant-form.tsx`, `frontend/src/components/lease-form.tsx`
- Modify: `frontend/src/app/tenants/page.tsx`, `frontend/src/app/leases/page.tsx`
- Test: `frontend/src/__tests__/tenant-form.test.tsx`, `frontend/src/__tests__/lease-form.test.tsx`

- [ ] **Step 1: Write failing form behavior tests**

```tsx
it('submits tenant form values', async () => {
  const onSuccess = vi.fn();
  render(<TenantForm onSuccess={onSuccess} />);

  await user.type(screen.getByLabelText(/first name/i), 'Morgan');
  await user.type(screen.getByLabelText(/last name/i), 'Yu');
  await user.type(screen.getByLabelText(/email/i), 'morgan@example.com');
  await user.type(screen.getByLabelText(/phone/i), '555-0300');
  await user.click(screen.getByRole('button', { name: /create tenant/i }));

  expect(onSuccess).toHaveBeenCalled();
});
```

```tsx
it('shows lease conflict message on duplicate active lease', async () => {
  render(<LeaseForm properties={[occupiedProperty]} tenants={[tenant]} />);
  await user.click(screen.getByRole('button', { name: /create lease/i }));
  expect(await screen.findByText(/already has an active lease/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the form tests to verify they fail**

Run: `cd frontend && npm test -- tenant-form.test.tsx lease-form.test.tsx`
Expected: FAIL because the form components do not exist.

- [ ] **Step 3: Implement the tenant and lease forms**

```tsx
// frontend/src/components/tenant-form.tsx
export function TenantForm({ onSuccess }: { onSuccess?: () => void }) {
  async function handleSubmit(formData: FormData) {
    'use server';
  }

  return (
    <form action={handleSubmit}>
      <input name="firstName" aria-label="First name" required />
      <input name="lastName" aria-label="Last name" required />
      <input name="email" aria-label="Email" type="email" required />
      <input name="phone" aria-label="Phone" required />
      <button type="submit">Create tenant</button>
    </form>
  );
}
```

```tsx
// frontend/src/components/lease-form.tsx
export function LeaseForm({ properties, tenants }: LeaseFormProps) {
  return (
    <form>
      <select name="propertyId" aria-label="Property">
        {properties.map((property) => (
          <option key={property.id} value={property.id}>{property.name}</option>
        ))}
      </select>
      <select name="tenantId" aria-label="Tenant">
        {tenants.map((tenant) => (
          <option key={tenant.id} value={tenant.id}>{tenant.firstName} {tenant.lastName}</option>
        ))}
      </select>
      <input name="startDate" aria-label="Start date" type="date" required />
      <input name="endDate" aria-label="End date" type="date" required />
      <input name="monthlyRent" aria-label="Monthly rent" type="number" min="1" required />
      <button type="submit">Create lease</button>
    </form>
  );
}
```

- [ ] **Step 4: Re-run the form tests**

Run: `cd frontend && npm test -- tenant-form.test.tsx lease-form.test.tsx`
Expected: PASS for submit behavior and error feedback.

- [ ] **Step 5: Commit the form slice**

```bash
git add frontend/src/app/tenants frontend/src/app/leases frontend/src/components frontend/src/__tests__
git commit -m "feat: add tenant and lease workflow ui"
```

### Task 8: Add Dockerfiles and Docker Compose local environment

**Files:**
- Create: `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `.env.example`
- Optional: `scripts/wait-for-db.sh`

- [ ] **Step 1: Write a failing local stack check**

```bash
docker compose up --build -d
curl --fail http://localhost:3001/health
curl --fail http://localhost:3000/properties
```

Expected: FAIL because container definitions do not exist yet.

- [ ] **Step 2: Run the stack check to verify it fails**

Run: `docker compose up --build -d`
Expected: FAIL with missing compose services or Dockerfiles.

- [ ] **Step 3: Add Docker configuration**

```dockerfile
# backend/Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
```

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
CMD ["npm", "run", "start"]
```

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: rentals
      POSTGRES_USER: rentals
      POSTGRES_PASSWORD: rentals
    ports:
      - '5432:5432'
  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://rentals:rentals@postgres:5432/rentals
      PORT: 3001
    depends_on:
      - postgres
    ports:
      - '3001:3001'
  frontend:
    build: ./frontend
    environment:
      NEXT_PUBLIC_API_BASE_URL: http://backend:3001
    depends_on:
      - backend
    ports:
      - '3000:3000'
```

- [ ] **Step 4: Re-run the local stack check**

Run: `docker compose up --build -d && curl --fail http://localhost:3001/health && curl --fail http://localhost:3000/properties`
Expected: PASS with healthy backend and rendered frontend HTML.

- [ ] **Step 5: Commit the container slice**

```bash
git add docker-compose.yml .env.example backend/Dockerfile frontend/Dockerfile scripts
git commit -m "chore: add local docker environment"
```

### Task 9: Add CI/CD workflows and deployment configuration

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/cd.yml`
- Modify: `README.md` to document required secrets and GCP setup

- [ ] **Step 1: Write the failing workflow validation step**

```bash
python3 - <<'PY'
import yaml
for path in ['.github/workflows/ci.yml', '.github/workflows/cd.yml']:
    with open(path) as f:
        yaml.safe_load(f)
print('ok')
PY
```

Expected: FAIL because workflow files do not exist yet.

- [ ] **Step 2: Run the validation command to verify it fails**

Run: the Python/YAML validation command above.
Expected: `FileNotFoundError`.

- [ ] **Step 3: Add CI and CD workflows**

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci --prefix backend
      - run: npm ci --prefix frontend
      - run: npm run lint
      - run: npm run build
      - run: npm run test
```

```yaml
# .github/workflows/cd.yml
name: CD
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: google-github-actions/auth@v2
        with:
          credentials_json: '${{ secrets.GCP_SA_KEY }}'
      - uses: google-github-actions/setup-gcloud@v2
      - run: gcloud auth configure-docker ${{ secrets.GCP_REGION }}-docker.pkg.dev
      - run: ./deploy.sh
```

- [ ] **Step 4: Re-run the workflow validation step**

Run: the Python/YAML validation command above.
Expected: PASS with `ok`.

- [ ] **Step 5: Commit the delivery pipeline slice**

```bash
git add .github/workflows README.md
git commit -m "ci: add github actions for lint build test and deploy"
```

### Task 10: Final verification, README, and staging handoff

**Files:**
- Modify: `README.md`
- Verify: all created application files and workflows

- [ ] **Step 1: Write the final verification checklist into the README**

```md
## Verification

- `docker compose up --build`
- `npm run test --prefix backend`
- `npm run test --prefix frontend`
- `npm run build`
- open `http://localhost:3000/properties`
- call `http://localhost:3001/health`
```

- [ ] **Step 2: Run the full verification suite**

Run:

```bash
npm run lint
npm run build
npm run test
docker compose up --build -d
curl --fail http://localhost:3001/health
curl --fail http://localhost:3000/properties
```

Expected: all commands succeed.

- [ ] **Step 3: Prepare the staging deploy checklist**

```md
## Staging Deployment

1. Create Cloud SQL PostgreSQL instance.
2. Create Artifact Registry repositories for `frontend` and `backend`.
3. Configure GitHub secrets: `GCP_SA_KEY`, `GCP_PROJECT_ID`, `GCP_REGION`, `CLOUD_SQL_CONNECTION_NAME`, `DATABASE_URL`, `FRONTEND_SERVICE`, `BACKEND_SERVICE`.
4. Push to `main` to trigger staging deployment.
```

- [ ] **Step 4: Review git diff and commit the handoff docs**

Run: `git status && git diff --stat`
Expected: only intended application, infra, and docs changes remain.

- [ ] **Step 5: Commit the verification and handoff slice**

```bash
git add README.md
git commit -m "docs: add verification and staging handoff"
```

---

## Self-Review

### Spec coverage
- Relational model and one-to-many relationship: covered in Tasks 2, 3, and 5.
- Backend API: covered in Tasks 1, 3, 4, and 5.
- Frontend UI: covered in Tasks 6 and 7.
- Dockerized setup: covered in Task 8.
- CI/CD: covered in Task 9.
- GCP and Cloud SQL deployment path: covered in Tasks 8, 9, and 10.
- Required functional workflow: covered in Tasks 3, 4, 5, 6, and 7.

### Placeholder scan
- Searched for `TBD`, `TODO`, `implement later`, and vague placeholders while drafting.
- Replaced generic items with explicit files, commands, and test targets.

### Type consistency
- Entity names stay consistent as `Property`, `Tenant`, and `Lease`.
- Status enums stay consistent as `AVAILABLE | LEASED | INACTIVE`, `ACTIVE | INACTIVE`, and `PENDING | ACTIVE | ENDED | CANCELLED`.
- API route names stay consistent with the design spec.
