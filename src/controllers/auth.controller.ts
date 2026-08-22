import { Request, Response } from 'express';
import * as auth from '../services/auth.service';
import { registerSchema, loginSchema, refreshSchema, logoutSchema } from '../validators/auth';

export async function register(req: Request, res: Response) { const result = await auth.register(registerSchema.parse(req.body)); res.status(201).json(result); }
export async function login(req: Request, res: Response) { const result = await auth.login(loginSchema.parse(req.body)); res.json(result); }
export async function refresh(req: Request, res: Response) { const { refreshToken } = refreshSchema.parse(req.body); res.json(await auth.refresh(refreshToken)); }
export async function logout(req: Request, res: Response) { const { refreshToken } = logoutSchema.parse(req.body); await auth.logout(refreshToken); res.status(204).send(); }
