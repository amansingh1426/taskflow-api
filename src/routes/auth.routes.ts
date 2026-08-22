import { Router } from 'express';
import * as c from '../controllers/auth.controller';
import { authRateLimit } from '../middleware/rateLimit';
const router = Router();
router.post('/register', authRateLimit, c.register);
router.post('/login', authRateLimit, c.login);
router.post('/refresh', authRateLimit, c.refresh);
router.post('/logout', authRateLimit, c.logout);
export default router;
