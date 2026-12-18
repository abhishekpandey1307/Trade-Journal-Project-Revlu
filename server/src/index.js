// Server entry point: connects to MongoDB Atlas and starts the Express HTTP server.
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  await connectDatabase();
  console.log('Connected to MongoDB');

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Server listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  const message = err instanceof Error ? err.message : 'Unknown startup error';
  console.error('Failed to start server:', message);
  process.exit(1);
});
