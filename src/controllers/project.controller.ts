import { Request, Response } from 'express';
import * as projects from '../services/project.service';
import { projectCreateSchema, projectUpdateSchema } from '../validators/project';

export async function list(req: Request, res: Response) { res.json(await projects.listProjects(req.auth!.organizationId)); }
export async function get(req: Request, res: Response) { res.json(await projects.getProject(req.auth!.organizationId, String(req.params.id))); }
export async function create(req: Request, res: Response) { res.status(201).json(await projects.createProject(req.auth!.organizationId, req.auth!.sub, projectCreateSchema.parse(req.body))); }
export async function update(req: Request, res: Response) { res.json(await projects.updateProject(req.auth!.organizationId, String(req.params.id), projectUpdateSchema.parse(req.body))); }
export async function remove(req: Request, res: Response) { await projects.deleteProject(req.auth!.organizationId, String(req.params.id)); res.status(204).send(); }
export async function dashboard(req: Request, res: Response) { res.json(await projects.dashboard(req.auth!.organizationId, String(req.params.id))); }
