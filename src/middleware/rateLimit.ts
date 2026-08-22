import rateLimit from 'express-rate-limit';

export const authRateLimit =
  process.env.NODE_ENV === 'test'
    ? (_req: any, _res: any, next: any) => next()
    : rateLimit({
      windowMs: 60_000,
      limit: 10,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: {
        error: 'Too many authentication requests',
        code: 'RATE_LIMITED',
        details: {},
      },
    });