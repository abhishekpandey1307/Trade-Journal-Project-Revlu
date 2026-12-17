import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = '7d';

export const authPayloadSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export interface JwtPayload {
  userId: string;
}

/** Hash a plain-text password with bcrypt. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** Compare a plain-text password against a stored bcrypt hash. */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Sign a session JWT containing the user's ID. */
export function signToken(userId: string, secret: string): string {
  return jwt.sign({ userId }, secret, { expiresIn: TOKEN_EXPIRY });
}

/** Verify a session JWT and return its payload. */
export function verifyToken(token: string, secret: string): JwtPayload {
  const decoded = jwt.verify(token, secret);
  if (typeof decoded !== 'object' || decoded === null || typeof decoded.userId !== 'string') {
    throw new Error('Invalid token payload');
  }
  return { userId: decoded.userId };
}
