import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';

export interface AccessClaims extends JwtPayload {
  sub: string;
  organizationId: string;
  role: 'org_admin' | 'member';
}

export const hashPassword = (password: string) => bcrypt.hash(password, env.BCRYPT_ROUNDS);
export const comparePassword = (password: string, hash: string) => bcrypt.compare(password, hash);

export function createAccessToken(userId: string, organizationId: string, role: AccessClaims['role']) {
  return jwt.sign({ sub: userId, organizationId, role }, env.JWT_ACCESS_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL as any });
}

export function verifyAccessToken(token: string): AccessClaims {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessClaims;
}

export function createRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
