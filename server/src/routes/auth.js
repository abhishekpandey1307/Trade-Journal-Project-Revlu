// Auth API routes: handles user signup, login, and fetching the logged-in user (/me).
import { Router } from 'express';
import { env } from '../config/env.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { authPayloadSchema, hashPassword, signToken, verifyPassword } from '../utils/auth.js';
import { formatZodErrors } from '../utils/validation.js';

const router = Router();
const requireAuth = createAuthMiddleware();

function toAuthUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post('/signup', async (req, res) => {
  const parsed = authPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(formatZodErrors(parsed.error.issues));
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({
      message: 'An account with this email already exists',
      fieldErrors: { email: 'This email is already registered' },
    });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await User.create({ email, passwordHash });
  const token = signToken(user._id.toString(), env.jwtSecret);

  res.status(201).json({
    token,
    user: toAuthUser(user),
  });
});

router.post('/login', async (req, res) => {
  const parsed = authPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(formatZodErrors(parsed.error.issues));
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const user = await User.findOne({ email });
  if (!user) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const isMatch = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!isMatch) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const token = signToken(user._id.toString(), env.jwtSecret);
  res.json({
    token,
    user: toAuthUser(user),
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(401).json({ message: 'User not found' });
    return;
  }

  res.json({ user: toAuthUser(user) });
});

export default router;
