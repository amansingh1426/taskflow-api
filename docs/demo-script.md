# 3–5 Minute Demo Script

## 1. Start the stack

```bash
docker compose up --build
```

Say: “TaskFlow has four runtime services: API, worker, PostgreSQL and Redis.”

## 2. Swagger

Open `http://localhost:3000/docs` and authenticate with the access token from `/auth/login`.

## 3. Multi-tenant security

- Create/login to Organization A.
- Create a project and task.
- Create Organization B with another account.
- Call Organization B's project using Organization A's token.
- Show `403` with `CROSS_TENANT_ACCESS` and no project payload.

## 4. Background jobs

Assign the task to an organization member.

Show:

- `POST /tasks/:id/assignments` returns `notificationJobId`.
- Worker terminal logs the mock email.
- `GET /jobs/:id` returns `completed`.

## 5. API features

Show task filtering by status/priority and the required pagination response. Show the project dashboard grouped by status.

## 6. Tests

Run:

```bash
npm test
```

Mention that integration tests use PostgreSQL rather than SQLite.

## Closing statement

“The design separates routes, controllers, validation, services and persistence, with tenant scoping enforced in the service layer. Redis/BullMQ handles asynchronous notifications without blocking API requests.”
