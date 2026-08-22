import { Request, Response } from 'express';
import { commentSchema } from '../validators/comment';
import * as comments from '../services/comment.service';
export async function list(req: Request, res: Response) { res.json(await comments.listComments(req.auth!.organizationId, String(req.params.taskId))); }
export async function create(req: Request, res: Response) { res.status(201).json(await comments.addComment(req.auth!.organizationId, String(req.params.taskId), req.auth!.sub, commentSchema.parse(req.body).body)); }
