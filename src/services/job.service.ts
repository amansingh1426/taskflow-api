import { Prisma, Status } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors';
import { notificationQueue } from '../queues/notificationQueue';

async function assertTaskScope(organizationId: string, taskId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId }, include: { project: { select: { organizationId: true, deletedAt: true } } } });
  if (!task || task.deletedAt) throw notFound('Task not found', 'TASK_NOT_FOUND');
  if (task.project.deletedAt || task.project.organizationId !== organizationId) throw forbidden('You do not have access to this task', 'CROSS_TENANT_ACCESS');
  return task;
}

function taskWhere(organizationId: string, taskId: string): Prisma.TaskWhereInput {
  return { id: taskId, deletedAt: null, project: { organizationId, deletedAt: null } };
}

export async function listTasks(organizationId: string, input: { page: number; limit: number; status?: Status; priority?: any; assignee?: string; dueFrom?: Date; dueTo?: Date; search?: string }) {
  const where: Prisma.TaskWhereInput = {
    deletedAt: null,
    project: { organizationId, deletedAt: null },
    ...(input.status ? { status: input.status } : {}),
    ...(input.priority ? { priority: input.priority } : {}),
    ...(input.assignee ? { assignments: { some: { userId: input.assignee } } } : {}),
    ...(input.dueFrom || input.dueTo ? { dueDate: { ...(input.dueFrom ? { gte: input.dueFrom } : {}), ...(input.dueTo ? { lte: input.dueTo } : {}) } } : {}),
    ...(input.search ? { OR: [{ title: { contains: input.search, mode: 'insensitive' } }, { description: { contains: input.search, mode: 'insensitive' } }] } : {})
  };
  const [data, total] = await prisma.$transaction([
    prisma.task.findMany({ where, include: { assignments: { include: { user: { select: { id: true, name: true, email: true } } } }, project: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, skip: (input.page - 1) * input.limit, take: input.limit }),
    prisma.task.count({ where })
  ]);
  return { data, total, page: input.page, limit: input.limit };
}

export async function getTask(organizationId: string, id: string) {
  await assertTaskScope(organizationId, id);
  const task = await prisma.task.findFirst({ where: taskWhere(organizationId, id), include: { project: true, assignments: { include: { user: { select: { id: true, name: true, email: true } } } }, comments: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } } } });
  if (!task) throw notFound('Task not found', 'TASK_NOT_FOUND');
  return task;
}

export async function createTask(organizationId: string, data: { projectId: string; title: string; description?: string; status?: Status; priority?: any; dueDate?: Date }) {
  const project = await prisma.project.findFirst({ where: { id: data.projectId, organizationId, deletedAt: null } });
  if (!project) throw notFound('Project not found', 'PROJECT_NOT_FOUND');
  return prisma.task.create({ data });
}

export async function updateTask(organizationId: string, id: string, data: Prisma.TaskUpdateInput) {
  await assertTaskScope(organizationId, id);
  const existing = await prisma.task.findFirst({ where: taskWhere(organizationId, id) });
  if (!existing) throw notFound('Task not found', 'TASK_NOT_FOUND');
  return prisma.task.update({ where: { id }, data });
}

export async function deleteTask(organizationId: string, id: string) {
  await assertTaskScope(organizationId, id);
  const existing = await prisma.task.findFirst({ where: taskWhere(organizationId, id) });
  if (!existing) throw notFound('Task not found', 'TASK_NOT_FOUND');
  return prisma.task.update({ where: { id }, data: { deletedAt: new Date() } });
}

export async function assignTask(organizationId: string, taskId: string, userId: string) {
  await assertTaskScope(organizationId, taskId);
  const task = await prisma.task.findFirst({ where: taskWhere(organizationId, taskId), include: { project: true } });
  if (!task) throw notFound('Task not found', 'TASK_NOT_FOUND');
  const member = await prisma.orgMember.findUnique({ where: { organizationId_userId: { organizationId, userId } }, include: { user: true } });
  if (!member) throw forbidden('Assigned user must belong to the same organization', 'ASSIGNEE_NOT_IN_ORG');
  const existing = await prisma.taskAssignment.findUnique({ where: { taskId_userId: { taskId, userId } } });
  if (existing) throw conflict('User is already assigned to this task', 'ASSIGNMENT_EXISTS');

  // Consistency strategy: persist the assignment and notification job in one DB transaction,
  // then enqueue BullMQ. If Redis enqueue fails, compensate by deleting both DB records.
  const { assignment, notificationJob } = await prisma.$transaction(async (tx) => {
    const assignment = await tx.taskAssignment.create({ data: { taskId, userId } });
    const notificationJob = await tx.notificationJob.create({
      data: {
        assignmentId: assignment.id,
        payload: { email: member.user.email, name: member.user.name, taskTitle: task.title }
      }
    });
    return { assignment, notificationJob };
  });

  try {
    const job = await notificationQueue.add('task-assigned', {
      notificationJobId: notificationJob.id,
      assignmentId: assignment.id,
      taskId,
      userId,
      email: member.user.email,
      name: member.user.name,
      taskTitle: task.title
    }, { jobId: notificationJob.id });
    await prisma.notificationJob.update({ where: { id: notificationJob.id }, data: { bullJobId: job.id } });
  } catch (error) {
    await prisma.$transaction([
      prisma.notificationJob.delete({ where: { id: notificationJob.id } }),
      prisma.taskAssignment.delete({ where: { id: assignment.id } })
    ]);
    throw error;
  }
  return prisma.taskAssignment.findUnique({ where: { id: assignment.id }, include: { user: { select: { id: true, name: true, email: true } }, task: true } });
}

export async function unassignTask(organizationId: string, taskId: string, userId: string) {
  await assertTaskScope(organizationId, taskId);
  const task = await prisma.task.findFirst({ where: taskWhere(organizationId, taskId) });
  const assignment = await prisma.taskAssignment.findUnique({ where: { taskId_userId: { taskId, userId } } });
  if (!assignment) throw notFound('Assignment not found', 'ASSIGNMENT_NOT_FOUND');
  return prisma.taskAssignment.delete({ where: { id: assignment.id } });
}

export async function bulkStatus(organizationId: string, taskIds: string[], status: Status) {
  const scoped = await prisma.task.findMany({ where: { id: { in: taskIds }, deletedAt: null, project: { organizationId, deletedAt: null } }, select: { id: true } });
  if (scoped.length !== taskIds.length) throw badRequest('One or more tasks are outside the organization or do not exist', 'TASK_SCOPE_ERROR');
  const result = await prisma.task.updateMany({ where: { id: { in: taskIds } }, data: { status } });
  return { updated: result.count };
}


export async function getJob(organizationId: string, jobId: string) {
  const job = await prisma.notificationJob.findFirst({
    where: {
      id: jobId,
      assignment: {
        task: {
          project: { organizationId, deletedAt: null },
          deletedAt: null
        }
      }
    },
    include: {
      assignment: {
        include: {
          task: { select: { id: true, title: true } },
          user: { select: { id: true, name: true, email: true } }
        }
      }
    }
  });
  if (!job) throw notFound('Job not found', 'JOB_NOT_FOUND');
  return {
    id: job.id,
    status: job.status,
    attempts: job.attempts,
    bullJobId: job.bullJobId,
    lastError: job.lastError,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
    assignment: job.assignment
  };
}
