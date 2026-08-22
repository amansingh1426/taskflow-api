import { prisma } from '../utils/prisma';
import { comparePassword, createAccessToken, createRefreshToken, hashPassword, hashToken } from '../utils/auth';
import { conflict, unauthorized } from '../utils/errors';
import { env } from '../config/env';

function refreshExpiry() {
  return new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
}

async function issueSession(userId: string, organizationId: string, role: 'org_admin' | 'member') {
  const refreshToken = createRefreshToken();
  await prisma.refreshToken.create({ data: { userId, organizationId, tokenHash: hashToken(refreshToken), expiresAt: refreshExpiry() } });
  return { accessToken: createAccessToken(userId, organizationId, role), refreshToken, expiresIn: 900 };
}

export async function register(input: { name: string; email: string; password: string; organizationName: string }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw conflict('Email is already registered', 'EMAIL_EXISTS');
  const passwordHash = await hashPassword(input.password);
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({ data: { name: input.name, email: input.email, passwordHash } });
    const organization = await tx.organization.create({ data: { name: input.organizationName } });
    const membership = await tx.orgMember.create({ data: { userId: user.id, organizationId: organization.id, role: 'org_admin' } });
    return { user, organization, membership };
  });
  const tokens = await issueSession(result.user.id, result.organization.id, 'org_admin');
  return { user: { id: result.user.id, name: result.user.name, email: result.user.email }, organization: result.organization, ...tokens };
}

export async function login(input: { email: string; password: string; organizationId?: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email }, include: { memberships: true } });
  if (!user || !(await comparePassword(input.password, user.passwordHash))) throw unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  const membership = input.organizationId
    ? user.memberships.find((m) => m.organizationId === input.organizationId)
    : user.memberships[0];
  if (!membership) throw unauthorized('User is not a member of the selected organization', 'NOT_ORG_MEMBER');
  const organization = await prisma.organization.findUnique({ where: { id: membership.organizationId } });
  const tokens = await issueSession(user.id, membership.organizationId, membership.role);
  return { user: { id: user.id, name: user.name, email: user.email }, organization, role: membership.role, ...tokens };
}

export async function refresh(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: { include: { memberships: true } } } });
  if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) throw unauthorized('Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  const membership = stored.user.memberships.find((m) => m.organizationId === stored.organizationId);
  if (!membership) throw unauthorized('User is no longer a member of this organization', 'NO_ORG_MEMBERSHIP');
  return issueSession(stored.userId, stored.organizationId, membership.role);
}

export async function logout(refreshToken: string) {
  await prisma.refreshToken.updateMany({ where: { tokenHash: hashToken(refreshToken), revokedAt: null }, data: { revokedAt: new Date() } });
}
