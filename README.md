# TaskFlow — Backend Technical Assignment

A production-oriented, multi-tenant backend for project and task management.

## Stack

- Node.js 22 + TypeScript + Express 5
- PostgreSQL 16 + Prisma
- Redis 7 + BullMQ
- Zod validation
- JWT + bcrypt (cost factor 12)
- Swagger UI + Postman collection
- Docker Compose
- Vitest + Supertest

## Implemented requirements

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

## Project structure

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

## Run with Docker Compose

1. Copy `.env.example` to `.env` and replace JWT secrets.
2. Start everything:

```bash
docker compose up --build
```

3. The API is available at `http://localhost:3000`.
4. Swagger UI: `http://localhost:3000/docs`.
5. Health check: `GET http://localhost:3000/health`.

The API container runs `prisma migrate deploy` before starting. The worker runs independently against the same PostgreSQL and Redis services.

## Local development

Prerequisites: Node.js 20+, PostgreSQL 16+, Redis 7+.

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

In another terminal:

```bash
npm run dev:worker
```

## Demo account

The seed creates:

```text
Email: aman@taskflow.local
Password: Password@123
```

Do not use this credential outside local/demo environments.

## Tests

Unit tests can run immediately:

```bash
npm test
```

For integration tests, set `TEST_DATABASE_URL` to a dedicated PostgreSQL database and run:

```bash
npm test
```

The integration suite covers login, task CRUD, validation, cross-tenant access and assignment/job persistence.

## Background job flow

1. `POST /tasks/:id/assignments` validates the task and assignee against the authenticated organization.
2. PostgreSQL transaction creates the assignment and durable `NotificationJob` record.
3. BullMQ job is enqueued before a success response is returned.
4. Worker consumes the job and performs mock email delivery asynchronously.
5. Failed jobs retry three times (four total attempts including the initial attempt) with exponential backoff: 1s, 2s, 4s.
6. Exhausted jobs are marked `failed` and copied to the dead-letter queue.
7. `GET /jobs/:id` reports the durable status and metadata.

## Security notes

- Never commit `.env` or credentials.
- Refresh tokens are stored hashed, not plaintext.
- Access tokens are short-lived.
- Authentication routes are rate-limited.
- Every protected resource lookup is tenant-scoped.
- Admin-only project deletion and member management are enforced server-side.
- Helmet and CORS are enabled.

## Submission checklist

- GitHub repository: push this repository as a public repo.
- Architecture: `docs/architecture.md`
- API docs: Swagger at `/docs`, plus `docs/API.md`
- Postman: `docs/TaskFlow.postman_collection.json`
- Demo video: record health check, register/login, project/task CRUD, cross-tenant 403, assignment, worker log and job status.
- Setup: this README + `.env.example`

## Suggested demo sequence

```text
1. docker compose up --build
2. Open Swagger UI
3. Register/login
4. Create project
5. Create task
6. Assign task to a member
7. Show worker processing the email job
8. Open GET /jobs/:id and show completed
9. Show task filters/pagination
10. Show a cross-tenant request returning 403
11. Run npm test
```
