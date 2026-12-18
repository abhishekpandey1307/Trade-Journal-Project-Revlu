// Protects private routes by checking the Bearer JWT token and attaching req.userId.
import { env } from '../config/env.js';
import { verifyToken } from '../utils/auth.js';

/** Verify Bearer JWT from Authorization header and attach userId to req. */
export function createAuthMiddleware(secret = env.jwtSecret) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    try {
      const payload = verifyToken(token, secret);
      req.userId = payload.userId;
      next();
    } catch {
      res.status(401).json({ message: 'Invalid or expired session' });
    }
  };
}
