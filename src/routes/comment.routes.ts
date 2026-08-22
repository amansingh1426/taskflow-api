import { Router } from 'express';
import * as c from '../controllers/comment.controller';
import { requireAuth } from '../middleware/auth';
const router = Router();
router.use(requireAuth);
router.get('/tasks/:taskId/comments', c.list);
router.post('/tasks/:taskId/comments', c.create);
export default router;
