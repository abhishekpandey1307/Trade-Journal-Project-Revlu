import { Router } from 'express';
import type { ApiErrorResponse, AuthResponse, AuthUser } from '../../../shared/types.js';
import { env } from '../config/env.js';
import { createAuthMiddleware, type AuthenticatedRequest } from '../middleware/auth.js';
import { User, type IUser } from '../models/User.js';
import { authPayloadSchema, hashPassword, signToken, verifyPassword } from '../utils/auth.js';

const router = Router();
const requireAuth = createAuthMiddleware();

function toAuthUser(user: IUser): AuthUser {
  return {
    id: user._id.toString(),
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

function formatZodErrors(issues: { path: (string | number)[]; message: string }[]): ApiErrorResponse {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? '');
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return {
    message: 'Please fix the highlighted fields',
    fieldErrors,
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
    } satisfies ApiErrorResponse);
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await User.create({ email, passwordHash });
  const token = signToken(user._id.toString(), env.jwtSecret);

  res.status(201).json({
    token,
    user: toAuthUser(user),
  } satisfies AuthResponse);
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
    res.status(401).json({ message: 'Invalid email or password' } satisfies ApiErrorResponse);
    return;
  }

  const isMatch = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!isMatch) {
    res.status(401).json({ message: 'Invalid email or password' } satisfies ApiErrorResponse);
    return;
  }

  const token = signToken(user._id.toString(), env.jwtSecret);
  res.json({
    token,
    user: toAuthUser(user),
  } satisfies AuthResponse);
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(401).json({ message: 'User not found' } satisfies ApiErrorResponse);
    return;
  }

  res.json({ user: toAuthUser(user) });
});

export default router;
