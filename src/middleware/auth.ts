import { NextFunction, Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { forbidden, unauthorized } from '../utils/errors';
import { verifyAccessToken } from '../utils/auth';

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw unauthorized();
    const claims = verifyAccessToken(header.slice(7));
    const membership = await prisma.orgMember.findUnique({
      where: { organizationId_userId: { organizationId: claims.organizationId, userId: claims.sub } },
      select: { role: true }
    });
    if (!membership) throw forbidden('User is not a member of this organization');
    req.auth = { ...claims, role: membership.role };
    next();
  } catch (error) {
    next(error instanceof Error && error.name === 'JsonWebTokenError' ? unauthorized('Invalid access token') : error);
  }
}

export function requireRole(...roles: Array<'org_admin' | 'member'>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth || !roles.includes(req.auth.role)) return next(forbidden('Insufficient permissions'));
    next();
  };
}
