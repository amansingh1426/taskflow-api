import type { Request } from 'express';
import type { AccessClaims } from './utils/auth';

declare global {
  namespace Express {
    interface Request {
      auth?: AccessClaims;
    }
  }
}

export type AuthenticatedRequest = Request & { auth: AccessClaims };
