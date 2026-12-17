# TaskFlow API

[![CI](https://github.com/amansingh1426/taskflow-api/actions/workflows/ci.yml/badge.svg)](https://github.com/amansingh1426/taskflow-api/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Manage projects across organizations with tenant-scoped access and queued assignment notifications.

## Quick start

Copy `.env.example` to `.env` and set independent local signing keys. Use `docker compose up --build` and visit [Swagger](http://localhost:3000/docs). Check `curl http://localhost:3000/health`. See [API examples](docs/API.md) and [architecture](docs/architecture.md). Use disposable local data only.

```mermaid
flowchart TD
    Client --> Express
    Express --> Prisma
    Prisma --> PostgreSQL
    Express --> BullMQ
    BullMQ --> Redis
    Redis --> Worker
```

[Verification guide](docs/verification.md)


A production-oriented, multi-tenant backend for project and task management.

## Test results

[GitHub Actions run](https://github.com/amansingh1426/taskflow-api/actions/runs/49998917621) · 10 tests passed, including five PostgreSQL integration tests. Re-run `npm run test:coverage` with disposable infrastructure as described in the verification guide.

| Statements | Branches | Functions | Lines |
| ---: | ---: | ---: | ---: |
| 73.38% | 64.63% | 43.18% | 73.38% |

Coverage reflects this run only. Retry exhaustion and worker failures need more direct tests.

## Stack

- Node.js 22 + TypeScript + Express 5
- PostgreSQL 16 + Prisma
- Redis 7 + BullMQ
- Zod validation
- JWT + bcrypt (cost factor 12)
- Swagger UI + Postman collection
- Docker Compose
- Vitest + Supertest

## Implemented Requirements

- [x] PostgreSQL normalized schema with required tables and enums
- [x] Prisma migration + seed data (2 organizations, 5 users, 3 projects, 12 tasks)
- [x] Documented CASCADE/RESTRICT foreign-key decisions
- [x] Indexes for tenant, status/priority, due date, assignments and comments
- [x] Soft delete for projects/tasks
- [x] Full-text search index bonus
- [x] Register/login/refresh/logout
- [x] bcrypt cost factor 12
- [x] 15-minute access JWT + 7-day refresh token
- [x] Refresh-token DB persistence, hashing, revocation and rotation
- [x] Organization RBAC (`org_admin`, `member`)
- [x] 10 requests/minute/IP authentication rate limit
- [x] Service-layer tenant scoping; client cannot choose resource organization context
- [x] Cross-tenant access returns 403 without protected resource data
- [x] Project and task CRUD
- [x] Task filters + offset pagination
- [x] Zod validation and consistent errors
- [x] Task assignment/unassignment
- [x] Same-organization assignee validation
- [x] Project dashboard task counts by status
- [x] Redis + BullMQ asynchronous assignment email notification
- [x] Assignment/queue consistency compensation strategy
- [x] 4 total attempts (3 retries) with exponential backoff (1s, 2s, 4s)
- [x] Dedicated dead-letter queue after retry exhaustion
- [x] `GET /jobs/:id`
- [x] API + worker + PostgreSQL + Redis Docker services
- [x] Unit and PostgreSQL integration tests
- [x] Swagger UI
- [x] Postman collection

## Project Structure

```text
src/
  config/          Environment validation
  controllers/     HTTP request/response handling
  middleware/      Auth, RBAC, rate limiting, errors
  queues/          Redis/BullMQ queues
  routes/          API routes
  services/        Business rules + tenant scoping
  utils/           Prisma/auth/pagination helpers
  validators/      Zod request schemas
  workers/         Background email worker

prisma/
  migrations/      Versioned PostgreSQL migration
  schema.prisma    ORM schema
  seed.ts          Demo data

tests/
  unit/
  integration/

docs/
  architecture.md
  API.md
  TaskFlow.postman_collection.json
```

## License and contact

[MIT](LICENSE) for original code. External models, data and media retain their own terms. [Aman Kumar Singh](https://github.com/amansingh1426) · [Report an issue](https://github.com/amansingh1426/taskflow-api/issues)
