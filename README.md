# Trade Journal

A full-stack web app where a trader records trades and reviews their performance.

## Tech Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Query, Recharts, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, Mongoose (MongoDB Atlas)
- **Testing & Tooling:** Vitest, ESLint, Prettier

## Project Structure
- `client/` — React frontend
- `server/` — Express API server
- `shared/` — Shared TypeScript types and P&L calculation module

## Setup
1. Copy `server/.env.example` to `server/.env` and add your MongoDB Atlas `MONGODB_URI` and `JWT_SECRET`.
2. Copy `client/.env.example` to `client/.env`.
3. Install dependencies in `server/` and `client/` (`npm install`).
4. Run dev servers:
   - `cd server && npm run dev`
   - `cd client && npm run dev`
