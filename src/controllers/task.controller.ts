import { Request, Response } from 'express';
import * as tasks from '../services/task.service';
import { assignmentSchema, bulkStatusSchema, taskCreateSchema, taskListSchema, taskUpdateSchema } from '../validators/task';

export async function list(req: Request, res: Response) { res.json(await tasks.listTasks(req.auth!.organizationId, taskListSchema.parse(req.query) as any)); }
export async function get(req: Request, res: Response) { res.json(await tasks.getTask(req.auth!.organizationId, String(req.params.id))); }
export async function create(req: Request, res: Response) { res.status(201).json(await tasks.createTask(req.auth!.organizationId, taskCreateSchema.parse(req.body) as any)); }
export async function update(req: Request, res: Response) { res.json(await tasks.updateTask(req.auth!.organizationId, String(req.params.id), taskUpdateSchema.parse(req.body) as any)); }
export async function remove(req: Request, res: Response) { await tasks.deleteTask(req.auth!.organizationId, String(req.params.id)); res.status(204).send(); }
export async function assign(req: Request, res: Response) { res.status(201).json(await tasks.assignTask(req.auth!.organizationId, String(req.params.id), assignmentSchema.parse(req.body).userId)); }
export async function unassign(req: Request, res: Response) { await tasks.unassignTask(req.auth!.organizationId, String(req.params.id), assignmentSchema.parse(req.body).userId); res.status(204).send(); }
export async function bulk(req: Request, res: Response) { const input = bulkStatusSchema.parse(req.body); res.json(await tasks.bulkStatus(req.auth!.organizationId, input.taskIds, input.status)); }
