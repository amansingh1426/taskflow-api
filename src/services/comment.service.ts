import { prisma } from '../utils/prisma';
import { notFound } from '../utils/errors';

export async function addComment(organizationId: string, taskId: string, authorId: string, body: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, deletedAt: null, project: { organizationId, deletedAt: null } } });
  if (!task) throw notFound('Task not found', 'TASK_NOT_FOUND');
  return prisma.comment.create({ data: { taskId, authorId, body }, include: { author: { select: { id: true, name: true } } } });
}

export async function listComments(organizationId: string, taskId: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, deletedAt: null, project: { organizationId, deletedAt: null } } });
  if (!task) throw notFound('Task not found', 'TASK_NOT_FOUND');
  return prisma.comment.findMany({ where: { taskId }, include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } });
}
