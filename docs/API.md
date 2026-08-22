# TaskFlow API Reference

Base URL: `http://localhost:3000`

Swagger UI: `http://localhost:3000/docs`

## Authentication

### POST `/auth/register`

```json
{
  "name": "Aman",
  "email": "aman@example.com",
  "password": "Password@123",
  "organizationName": "Acme"
}
```

Creates a user and first organization with `org_admin` membership.

### POST `/auth/login`

```json
{
  "email": "aman@example.com",
  "password": "Password@123",
  "organizationId": "optional-uuid"
}
```

### POST `/auth/refresh`

```json
{ "refreshToken": "..." }
```

Refresh tokens rotate on use.

### POST `/auth/logout`

```json
{ "refreshToken": "..." }
```

## Members

All member endpoints require an admin access token.

- `GET /members`
- `POST /members`
- `DELETE /members/:userId`

## Projects

- `GET /projects`
- `POST /projects`
- `GET /projects/:id`
- `PATCH /projects/:id`
- `DELETE /projects/:id` — admin only
- `GET /projects/:id/dashboard`

## Tasks

- `GET /tasks?page=1&limit=20&status=todo&priority=high&assignee=<uuid>&dueFrom=<date>&dueTo=<date>&search=keyword`
- `POST /tasks`
- `GET /tasks/:id`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `POST /tasks/:id/assignments`
- `DELETE /tasks/:id/assignments`
- `PATCH /tasks/bulk-status`

Task list responses use the required offset pagination shape:

```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "limit": 20
}
```

## Comments

- `GET /tasks/:taskId/comments`
- `POST /tasks/:taskId/comments`

## Jobs

`GET /jobs/:id` returns:

```json
{
  "id": "uuid",
  "status": "pending | active | completed | failed",
  "attempts": 1,
  "metadata": {},
  "lastError": null,
  "createdAt": "...",
  "updatedAt": "..."
}
```

## Error format

```json
{
  "error": "Task not found",
  "code": "TASK_NOT_FOUND",
  "details": {}
}
```

Cross-tenant resource access uses HTTP 403 with `CROSS_TENANT_ACCESS` and does not include the protected resource body.
