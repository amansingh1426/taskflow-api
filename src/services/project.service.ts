import { prisma } from '../utils/prisma';
import { forbidden, notFound } from '../utils/errors';

async function assertProjectScope(organizationId: string, id: string) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project || project.deletedAt) throw notFound('Project not found', 'PROJECT_NOT_FOUND');
  if (project.organizationId !== organizationId) throw forbidden('You do not have access to this project', 'CROSS_TENANT_ACCESS');
  return project;
}

export async function listProjects(organizationId: string) {
  return prisma.project.findMany({ where: { organizationId, deletedAt: null }, include: { _count: { select: { tasks: true } } }, orderBy: { createdAt: 'desc' } });
}

export async function getProject(organizationId: string, id: string) {
  await assertProjectScope(organizationId, id);
  return prisma.project.findFirst({ where: { id, organizationId, deletedAt: null }, include: { _count: { select: { tasks: true } } } });
}

export async function createProject(organizationId: string, createdById: string, data: { name: string; description?: string }) {
  return prisma.project.create({ data: { ...data, organizationId, createdById } });
}

export async function updateProject(organizationId: string, id: string, data: { name?: string; description?: string }) {
  await assertProjectScope(organizationId, id);
  return prisma.project.update({ where: { id }, data });
}

export async function deleteProject(organizationId: string, id: string) {
  await assertProjectScope(organizationId, id);
  return prisma.project.update({ where: { id }, data: { deletedAt: new Date() } });
}

export async function dashboard(organizationId: string, projectId: string) {
  await assertProjectScope(organizationId, projectId);
  const groups = await prisma.task.groupBy({ by: ['status'], where: { project: { organizationId }, projectId, deletedAt: null }, _count: { _all: true } });
  return Object.fromEntries(['todo', 'in_progress', 'review', 'done'].map((status) => [status, groups.find((g) => g.status === status)?._count._all ?? 0]));
}
