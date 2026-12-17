# Verification

Use a dedicated disposable PostgreSQL database only. Integration tests clear records. Set DATABASE_URL and TEST_DATABASE_URL to that same test database, start Redis, then run `npm ci && npm run prisma:generate && npm run prisma:deploy && npm run test:coverage`. Confirm the integration suite ran. Coverage is printed by Vitest.

For a local demo, open Swagger and exercise login and project creation. Run `node scripts/benchmark.mjs` for 50 sequential health checks after five warmups. This measures HTTP overhead only. Next, profile authenticated queries and exercise retry exhaustion.
