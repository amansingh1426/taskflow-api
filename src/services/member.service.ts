import { prisma } from '../utils/prisma';
import { conflict, notFound } from '../utils/errors';
import { hashPassword } from '../utils/auth';

export async function listMembers(organizationId: string) {
  return prisma.orgMember.findMany({ where: { organizationId }, include: { user: { select: { id: true, name: true, email: true, createdAt: true } } }, orderBy: { createdAt: 'asc' } });
}

export async function addMember(organizationId: string, input: { name: string; email: string; password: string; role: 'org_admin' | 'member' }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordHash = await hashPassword(input.password);
  const user = existing ?? await prisma.user.create({ data: { name: input.name, email: input.email, passwordHash } });
  const membership = await prisma.orgMember.findUnique({ where: { organizationId_userId: { organizationId, userId: user.id } } });
  if (membership) throw conflict('User is already a member', 'MEMBER_EXISTS');
  return prisma.orgMember.create({ data: { organizationId, userId: user.id, role: input.role }, include: { user: { select: { id: true, name: true, email: true } } } });
}

export async function removeMember(organizationId: string, userId: string) {
  const membership = await prisma.orgMember.findUnique({ where: { organizationId_userId: { organizationId, userId } } });
  if (!membership) throw notFound('Member not found', 'MEMBER_NOT_FOUND');
  await prisma.orgMember.delete({ where: { id: membership.id } });
}
