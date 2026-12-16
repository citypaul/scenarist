# Prisma 7 + Scenarist Demo

Runnable reference example demonstrating **Prisma 7** (`@prisma/adapter-pg` + `prisma-client` generator) alongside **Scenarist** (`@scenarist/express-adapter`) and **Testcontainers** (`@testcontainers/postgresql`).

## What It Demonstrates

1. **Fast parallel tests with the Repository Pattern (`tests/checkout-parallel.test.ts`)**
   - `InMemoryUserRepository` & `InMemoryOrderRepository` partitioned by Scenarist's built-in `testIdStorage` (`AsyncLocalStorage`)
   - Scenarist mocks external Stripe HTTP calls (`POST https://api.stripe.com/v1/charges`) per test ID
   - Concurrent tests using the same email and opposite Stripe scenarios run in parallel without interfering

2. **Real PostgreSQL integration tests with Prisma 7 + Testcontainers (`tests/prisma-repository.test.ts`)**
   - Uses Prisma 7's `prisma-client` generator (`output = "../src/generated/prisma"`) and `@prisma/adapter-pg` (`new PrismaPg({ connectionString })`)
   - Starts a real PostgreSQL 16 container via `@testcontainers/postgresql` (`new PostgreSqlContainer("postgres:16")`, `container.getConnectionUri()`), applies migrations with `prisma migrate deploy`, verifies unique email constraints (`P2002`), and runs end-to-end checkout tests with real PostgreSQL writes + Scenarist-mocked Stripe responses

## Running Locally

```bash
cd demo/prisma-example
pnpm install
pnpm prisma:generate
pnpm typecheck
```

### Fast Parallel Repository Tests (No Docker Required)

```bash
pnpm test:parallel
```

### Full Suite (With Docker / Testcontainers)

```bash
pnpm test
```

### Running Database Tests Without Docker (Using Local `prisma dev`)

If you don't have Docker running locally, you can point `DATABASE_URL` at a local Postgres instance (for example, `pnpm exec prisma dev`):

```bash
DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable" pnpm test
```
