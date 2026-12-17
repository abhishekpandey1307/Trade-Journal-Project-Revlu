import type { NextFunction, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { createAuthMiddleware, type AuthenticatedRequest } from '../middleware/auth.js';
import {
  authPayloadSchema,
  hashPassword,
  signToken,
  verifyPassword,
  verifyToken,
} from '../utils/auth.js';

const TEST_SECRET = 'unit-test-jwt-secret';

describe('auth utils', () => {
  it('hashes and verifies passwords', async () => {
    const hash = await hashPassword('password123');
    expect(hash).not.toBe('password123');
    expect(await verifyPassword('password123', hash)).toBe(true);
    expect(await verifyPassword('wrong-password', hash)).toBe(false);
  });

  it('signs and verifies JWT tokens', () => {
    const token = signToken('user-123', TEST_SECRET);
    const payload = verifyToken(token, TEST_SECRET);
    expect(payload.userId).toBe('user-123');
  });

  it('rejects tokens signed with a different secret', () => {
    const token = signToken('user-123', TEST_SECRET);
    expect(() => verifyToken(token, 'other-secret')).toThrow();
  });

  it('validates email and password rules', () => {
    const valid = authPayloadSchema.safeParse({
      email: 'trader@example.com',
      password: 'password123',
    });
    expect(valid.success).toBe(true);

    const badEmail = authPayloadSchema.safeParse({
      email: 'not-an-email',
      password: 'password123',
    });
    expect(badEmail.success).toBe(false);

    const shortPass = authPayloadSchema.safeParse({
      email: 'trader@example.com',
      password: '123',
    });
    expect(shortPass.success).toBe(false);
  });
});

describe('auth middleware', () => {
  function createMockRes() {
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    return res as unknown as Response & {
      status: ReturnType<typeof vi.fn>;
      json: ReturnType<typeof vi.fn>;
    };
  }

  it('returns 401 when Authorization header is missing', () => {
    const middleware = createAuthMiddleware(TEST_SECRET);
    const req = { headers: {} } as AuthenticatedRequest;
    const res = createMockRes();
    const next = vi.fn() as NextFunction;

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when token is invalid', () => {
    const middleware = createAuthMiddleware(TEST_SECRET);
    const req = {
      headers: { authorization: 'Bearer invalid.token.here' },
    } as AuthenticatedRequest;
    const res = createMockRes();
    const next = vi.fn() as NextFunction;

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches userId and calls next for valid token', () => {
    const middleware = createAuthMiddleware(TEST_SECRET);
    const token = signToken('user-abc', TEST_SECRET);
    const req = {
      headers: { authorization: `Bearer ${token}` },
    } as AuthenticatedRequest;
    const res = createMockRes();
    const next = vi.fn() as NextFunction;

    middleware(req, res, next);

    expect(req.userId).toBe('user-abc');
    expect(next).toHaveBeenCalledOnce();
  });
});
