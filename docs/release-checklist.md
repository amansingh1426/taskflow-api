# Release Checklist

- [ ] Set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values.
- [ ] Use managed PostgreSQL and Redis with TLS/authentication in production.
- [ ] Run `npm run prisma:deploy` during controlled deployment.
- [ ] Run unit + integration tests against a dedicated PostgreSQL test database.
- [ ] Confirm `/health` and `/docs` availability.
- [ ] Verify worker logs and dead-letter queue behavior.
- [ ] Verify cross-tenant requests return 403.
- [ ] Do not commit `.env`, credentials or API keys.
- [ ] Record the demo using non-sensitive local credentials.
