import { Router } from 'express';
import * as c from '../controllers/job.controller';
import { requireAuth } from '../middleware/auth';
const router = Router();
router.get('/:id', requireAuth, c.get);
export default router;
