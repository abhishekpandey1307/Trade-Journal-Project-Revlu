// Auth router: maps /signup, /login, and /me endpoints to authController handlers.
import { Router } from 'express';
import { getMe, login, signup } from '../controllers/authController.js';
import { createAuthMiddleware } from '../middleware/auth.js';

const router = Router();
const requireAuth = createAuthMiddleware();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', requireAuth, getMe);

export default router;
