# Revlu Trade Journal

A full-stack trading journal web application where traders record trades, analyze performance metrics and charts, filter/search history, and export filtered CSV reports.

## Features
- **Brand Landing Page:** Animated GSAP product intro page for Revlu Trade Journal.
- **Authentication:** Email + password signup, login, logout, `bcryptjs` password hashing, JWT sessions, and automatic `401` logout.
- **Trade Management:** Add, edit, and soft-delete (`isDeleted`) trades with timestamps (`entryDate`, `exitDate`), tags, notes, and integer money storage (paise/cents).
- **Trade Listing:** 20 trades/page pagination, debounced symbol/tag search with request cancellation, side & date range filters, sorting by date or P&L, and responsive mobile cards + one-line ellipsis desktop table.
- **Shared P&L Engine:** Shared `shared/pnl.js` module for `BUY` and `SELL` P&L, open trade exclusion, win rate, and rounding.
- **Statistics Dashboard:** Total P&L, win rate, average win, average loss, closed trades count, Cumulative P&L area chart, and P&L by Symbol / Tag bar chart with close-date range filter.
- **CSV Export:** Download filtered and sorted trades as `trades.csv` through the shared API client.
- **UX Polish:** Light & Dark mode toggle, toast notifications, show/hide password toggle, and responsive layout across phone, tablet, and desktop.

---

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, React Query (`@tanstack/react-query`), Axios, React Router, Recharts, GSAP, Lucide Icons
- **Backend:** Node.js, Express (Router + Controller architecture), Mongoose (MongoDB Atlas), Zod, `bcryptjs`, `jsonwebtoken`
- **Testing & Tooling:** Vitest, ESLint (`--max-warnings=0`), Prettier

---

## Project Structure
```text
project_revlu/
├── client/                  # React frontend (Vite + Tailwind)
│   └── src/
│       ├── api/             # Shared Axios client, error parser, resource APIs
│       ├── components/      # Navbar, AuthForm, Modals, Filters, Pagination
│       ├── context/         # AuthContext, ThemeContext, ToastContext
│       ├── hooks/           # useDebouncedValue
│       ├── pages/           # LandingPage, LoginPage, SignupPage, TradesPage, StatsPage
│       └── utils/           # Currency and timestamp formatters
├── server/                  # Express API backend
│   └── src/
│       ├── config/          # Environment validation & MongoDB connection
│       ├── controllers/     # authController, tradeController
│       ├── middleware/      # JWT auth middleware
│       ├── models/          # User & Trade Mongoose schemas
│       ├── routes/          # Express routers (/api/auth, /api/trades)
│       ├── utils/           # Auth helpers, Zod validation, query builder, CSV exporter
│       └── __tests__/       # Vitest unit tests
└── shared/                  # Shared P&L calculation engine (pnl.js)
```

---

## Setup

### 1. Prerequisites
- Node.js `v20+` (tested on `v22.14.0`)
- MongoDB Atlas cluster (or local MongoDB)

### 2. Environment Variables
Copy the example env files and fill in your values:

```powershell
copy server\.env.example server\.env
copy client\.env.example client\.env
```

**`server/.env`:**
- `PORT=5000`
- `MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/trade-journal?retryWrites=true&w=majority`
- `JWT_SECRET=<long-random-secret>`
- `CLIENT_URL=http://localhost:5173`

**`client/.env`:**
- `VITE_API_URL=http://localhost:5000/api`

### 3. Install Dependencies
```powershell
cd server
npm install

cd ..\client
npm install
```

### 4. Run Locally
Start both servers in separate terminals:
```powershell
# Terminal 1 (Backend)
cd server
npm run dev

# Terminal 2 (Frontend)
cd client
npm run dev
```

---

## Scripts

### Server (`server/`)
| Script | Description |
| :--- | :--- |
| `npm run dev` | Start backend with `node --watch src/index.js` |
| `npm start` | Start backend in production (`node src/index.js`) |
| `npm test` | Run Vitest unit tests (`vitest run`) |
| `npm run lint` | Run ESLint with `--max-warnings=0` |
| `npm run build` | Syntax check entry file (`node --check src/index.js`) |
| `npm run format` | Format code with Prettier |

### Client (`client/`)
| Script | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server (`http://localhost:5173`) |
| `npm run build` | Build production bundle (`vite build`) |
| `npm test` | Run Vitest unit tests (`vitest run`) |
| `npm run lint` | Run ESLint with `--max-warnings=0` |
| `npm run format` | Format code with Prettier |

---

## Data Model

### `User` (`server/src/models/User.js`)
| Field | Type | Notes |
| :--- | :--- | :--- |
| `email` | `String` | Required, unique, lowercase, trimmed |
| `passwordHash` | `String` | Required (`bcryptjs`, 10 salt rounds) |
| `createdAt` / `updatedAt` | `Date` | Managed by Mongoose timestamps |

### `Trade` (`server/src/models/Trade.js`)
| Field | Type | Notes |
| :--- | :--- | :--- |
| `userId` | `ObjectId` | Indexed reference to `User` |
| `symbol` | `String` | Required, uppercase, trimmed |
| `side` | `'BUY' \| 'SELL'` | Required |
| `entryPriceCents` | `Number` | Required integer (paise/cents) |
| `exitPriceCents` | `Number \| null` | `null` while trade is open |
| `quantity` | `Number` | Required, positive |
| `entryDate` | `Date` | Required entry timestamp |
| `exitDate` | `Date \| null` | Optional exit timestamp |
| `tags` | `String[]` | Lowercased, deduplicated tags |
| `notes` | `String` | Optional trade notes |
| `isDeleted` | `Boolean` | Soft-delete flag (`false` by default) |
| `deletedAt` | `Date \| null` | Timestamp when soft-deleted |

---

## API Endpoints
- `GET /api/health` — Server health check
- `POST /api/auth/signup` — Register new account
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current user (protected)
- `GET /api/trades` — Paginated, filtered, sorted trades (protected)
- `POST /api/trades` — Create trade (protected)
- `PATCH /api/trades/:id` — Update owned trade (protected)
- `DELETE /api/trades/:id` — Soft-delete owned trade (protected)
- `GET /api/trades/stats` — Summary metrics and chart series (protected)
- `GET /api/trades/export` — Download filtered trades as CSV (protected)

---

## Screenshots
> Add your screenshots to `docs/screenshots/` and link them below:
- **Landing Page (GSAP Intro):** `docs/screenshots/landing.png`
- **Trades List (Light & Dark Mode):** `docs/screenshots/trades.png`
- **Statistics Dashboard:** `docs/screenshots/stats.png`
- **Mobile View:** `docs/screenshots/mobile.png`
