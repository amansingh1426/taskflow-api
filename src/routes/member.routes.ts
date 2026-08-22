import { Router } from 'express';
import * as c from '../controllers/member.controller';
import { requireAuth, requireRole } from '../middleware/auth';
const router = Router();
router.use(requireAuth, requireRole('org_admin'));
router.get('/', c.list);
router.post('/', c.create);
router.delete('/:userId', c.remove);
export default router;
