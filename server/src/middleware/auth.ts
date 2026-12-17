import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { verifyToken } from '../utils/auth.js';

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

/** Verify Bearer JWT from Authorization header and attach userId to req. */
export function createAuthMiddleware(secret: string = env.jwtSecret) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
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
