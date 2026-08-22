import { Request, Response } from 'express';
import { z } from 'zod';
import * as members from '../services/member.service';

const createMemberSchema = z.object({ name: z.string().min(2), email: z.string().email().transform((v) => v.toLowerCase()), password: z.string().min(8), role: z.enum(['org_admin', 'member']).default('member') });
const idSchema = z.object({ userId: z.string().uuid() });
export async function list(req: Request, res: Response) { res.json(await members.listMembers(req.auth!.organizationId)); }
export async function create(req: Request, res: Response) { res.status(201).json(await members.addMember(req.auth!.organizationId, createMemberSchema.parse(req.body))); }
export async function remove(req: Request, res: Response) { await members.removeMember(req.auth!.organizationId, idSchema.parse({ userId: String(req.params.userId) }).userId); res.status(204).send(); }
