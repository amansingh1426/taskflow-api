import { Request, Response } from 'express';
import { getJob } from '../services/job.service';
export async function get(req: Request, res: Response) { res.json(await getJob(req.auth!.organizationId, String(req.params.id))); }
