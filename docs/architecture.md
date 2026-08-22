# TaskFlow Architecture

## Overview

TaskFlow is a multi-tenant REST backend built with Node.js, Express, TypeScript, PostgreSQL, Prisma, Redis and BullMQ.

```text
Client
  |
  v
Express API
  |-- Helmet / CORS / JSON / Rate Limit
  |-- JWT middleware -> organization membership + role
  |
  +--> Controllers -> Zod validation -> Services -> Prisma -> PostgreSQL
  |
  +--> Assignment service -> DB transaction -> BullMQ -> Redis
                                      |
                                      v
                                  Worker
                                      |
                                      +--> Mock email provider
                                      +--> retry 1s / 2s / 4s
                                      +--> dead-letter queue after exhaustion
```

## Multi-tenancy

The access token carries the authenticated user and organization context. Every authenticated request re-validates the user's `org_members` membership. Service-layer resource queries always scope through `organizationId` and never trust a client-provided organization ID.

For a resource ID belonging to another organization, the service first checks the resource globally and returns `403 CROSS_TENANT_ACCESS` rather than leaking resource data.

## Database decisions

- `Organization -> Project` uses `CASCADE`: projects are tenant-owned.
- `Project -> Task` uses `CASCADE`: tasks are owned by projects.
- `Task -> TaskAssignment` and `Task -> Comment` use `CASCADE`: child records have no independent lifecycle.
- Creator/author references use `RESTRICT` to protect audit history.
- Soft delete is implemented on projects and tasks with `deletedAt`.
- Compound indexes support the most common tenant, status, due-date and assignment queries.

## Authentication

- Passwords use bcrypt with cost factor 12.
- Access tokens expire after 15 minutes.
- Refresh tokens expire after 7 days and are stored as SHA-256 hashes.
- Refresh token rotation revokes the old token before issuing a new one.
- Authentication endpoints are limited to 10 requests/minute/IP.

## Assignment consistency

The assignment endpoint first creates the assignment and its durable notification-job record in one PostgreSQL transaction. It then enqueues the BullMQ job before returning success. If Redis enqueueing fails, a compensating transaction removes both records, preventing a successful API response from leaving an assignment without its notification job.

This is a pragmatic transaction + compensation strategy for the assignment scope. A larger production system could evolve this into a transactional outbox dispatcher for stronger crash-recovery guarantees.

## Background processing

BullMQ uses Redis for asynchronous email notification jobs. Jobs have four total attempts (three retries) and exponential backoff starting at 1 second: 1s, 2s, 4s. The worker updates the durable job record on active/completed/failed states. Once all attempts are exhausted, the job is also copied to the dedicated dead-letter queue and remains visible through `GET /jobs/:id` as `failed`.

## API layering

```text
Route -> Controller -> Validator -> Service -> Prisma
```

Controllers stay thin. Services own authorization scope and business rules. Prisma is isolated behind service/data access code.

## Testing strategy

Unit tests cover authentication utilities, assignment validation and pagination. Integration tests use PostgreSQL and exercise login, CRUD, cross-tenant access, validation and assignment-job persistence. Integration tests are skipped when `TEST_DATABASE_URL` is not configured, while Docker Compose provides a dedicated PostgreSQL test database.
