# Migration policy

Prisma uses forward-only versioned migrations rather than Rails-style `up/down` files. This repository intentionally does not maintain a second manually edited schema file.

For local development, create a corrective migration with:

```bash
npx prisma migrate dev --name <change-name>
```

For deployment:

```bash
npx prisma migrate deploy
```

If a rollback is required, restore the database from a tested backup or deploy a new corrective migration. This avoids destructive, unreviewed automatic down migrations in production.
