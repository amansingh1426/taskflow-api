import { z } from 'zod';
import { paginationSchema } from './common';

const status = z.enum(['todo', 'in_progress', 'review', 'done']);
const priority = z.enum(['low', 'medium', 'high', 'urgent']);

export const taskCreateSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(10000).optional(),
  status: status.default('todo'),
  priority: priority.default('medium'),
  dueDate: z.coerce.date().optional()
});

export const taskUpdateSchema = taskCreateSchema.omit({ projectId: true }).partial();
export const taskListSchema = paginationSchema.extend({
  status: status.optional(),
  priority: priority.optional(),
  assignee: z.string().uuid().optional(),
  dueFrom: z.coerce.date().optional(),
  dueTo: z.coerce.date().optional(),
  search: z.string().trim().max(200).optional()
});
export const assignmentSchema = z.object({ userId: z.string().uuid() });
export const bulkStatusSchema = z.object({ taskIds: z.array(z.string().uuid()).min(1).max(100), status });
