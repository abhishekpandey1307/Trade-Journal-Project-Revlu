import cors from 'cors';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import tradeRoutes from './routes/trades.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientUrl }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/trades', tradeRoutes);

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    void _next;
    console.error('Unhandled server error:', err.message);
    res.status(500).json({ message: 'Something went wrong on the server' });
  });

  return app;
}
