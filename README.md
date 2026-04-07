# Parking Lot Allocation System

A raffle-based system for fairly assigning parking spots to building residents. When demand exceeds supply, a weighted raffle ensures equitable distribution over time.

## Quick Start (Docker)

```bash
cp .env.example backend/.env
docker compose up --build
```

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:3000/api/v1

The database is automatically seeded with sample data:

| Role     | Email             | Password    |
| -------- | ----------------- | ----------- |
| Admin    | admin@parking.com | admin123    |
| Resident | alice@parking.com | resident123 |

10 residents and 7 parking spots are created by default.

## Local Development

**Prerequisites**: Node.js 20+, npm

### Backend

```bash
cd backend
cp ../.env.example .env
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev          # Starts on :3000
```

### Frontend

```bash
cd frontend
npm install
npm start            # Starts on :4200
```

## Testing

### Backend (Jest)

```bash
cd backend
npm test             # 54 tests across 6 suites
npm run test:watch   # Watch mode
```

Covers: raffle algorithm (weighted fairness, concurrency, edge cases), resident/parking-spot CRUD with reactivation, auth service, error classes, pagination utilities.

### Frontend (Vitest via Angular CLI)

```bash
cd frontend
npx ng test          # 27 tests across 4 suites
```

Covers: AuthService (login/logout/session restore), ResidentFacade (CRUD + reload), RaffleFacade (raffle execution, history, spot caching), ToastService (lifecycle, auto-dismiss).

## Architecture

### Backend: Layered Architecture

```
Routes -> Controllers -> Services -> Repositories -> Prisma (SQLite)
```

- **Routes** mount under `/api/v1/` with Zod validation middleware
- **Services** contain all business logic (raffle algorithm, auth, CRUD)
- **Repositories** abstract Prisma queries; services never access Prisma directly
- **Middlewares**: JWT authentication, role-based authorization, global error handler

### Frontend: Facade + Signals

```
Components -> Facades -> HttpClient -> API
```

- **Facades** (`*.facade.ts`) encapsulate HTTP calls and expose Angular signals for state (data, loading, error)
- **Components** are standalone, consume only facades, never call HttpClient directly
- **Interceptors** handle JWT attachment and global error responses
- **Guards** enforce route-level access control (auth + admin)

### Real-Time Updates

Socket.IO pushes raffle results to all connected clients when a raffle completes. The frontend `SocketService` listens for events and updates the UI automatically.

### Scheduled Execution

`node-cron` triggers the raffle every 3 months. The next run date is persisted in the `ScheduleConfig` table so it survives server restarts. Manual raffle execution resets the schedule to 3 months from the trigger time.

## Raffle Algorithm

1. **If active residents <= active parking spots**: all residents are assigned randomly (Fisher-Yates shuffle)
2. **If active residents > active parking spots**: weighted random selection
   - Residents who **did not win** in the most recent session receive **3x weight**
   - Previous winners receive **1x weight**
   - This ensures fairness over multiple cycles without completely excluding recent winners

**Constraints**:

- Each resident receives at most one spot per session
- Each spot is assigned at most once per session
- Cannot run with zero active residents or zero active spots
- Concurrent execution is prevented via an in-memory lock flag

## Key Design Decisions

### Soft Deletes with Reactivation

Users and parking spots use an `isActive` flag instead of hard deletes. This preserves historical raffle data integrity through foreign key references. Re-creating a previously deleted entity (same email or label) reactivates the existing record instead of failing with a uniqueness conflict.

### SQLite

Chosen for zero-configuration deployment — no external database server required. The entire database is a single file, making it trivial to seed, reset, and ship in Docker. Prisma ORM abstracts the database layer, so migrating to PostgreSQL would only require changing the datasource in `schema.prisma`.

### Facade Pattern over NgRx

Angular signals + facades provide reactive state management without the boilerplate of a full store library. Each feature domain has its own facade that manages loading, error, and data signals. This keeps components thin and testable while avoiding the complexity of actions/reducers/effects.

### JWT with localStorage

Tokens are stored in localStorage for simplicity. The auth interceptor automatically attaches tokens to outgoing requests. Session restoration on page reload reads from localStorage in the AuthService constructor.

## API Routes

All prefixed with `/api/v1/`:

| Method | Endpoint            | Auth   | Description                   |
| ------ | ------------------- | ------ | ----------------------------- |
| POST   | /auth/login         | Public | Authenticate and receive JWT  |
| POST   | /auth/register      | Admin  | Create new admin account      |
| GET    | /residents          | Admin  | List residents (paginated)    |
| POST   | /residents          | Admin  | Create resident               |
| PUT    | /residents/:id      | Admin  | Update resident               |
| DELETE | /residents/:id      | Admin  | Soft-delete resident          |
| GET    | /parking-spots      | Auth   | List all parking spots        |
| POST   | /parking-spots      | Admin  | Create parking spot           |
| PUT    | /parking-spots/:id  | Admin  | Update parking spot           |
| DELETE | /parking-spots/:id  | Admin  | Soft-delete parking spot      |
| POST   | /raffle/run         | Admin  | Execute raffle                |
| GET    | /raffle/history     | Auth   | Raffle history (paginated)    |
| GET    | /raffle/history/:id | Auth   | Single raffle session details |
| GET    | /audit-logs         | Admin  | Audit trail (paginated)       |

## Environment Variables

See `.env.example`:

| Variable       | Description                | Default                 |
| -------------- | -------------------------- | ----------------------- |
| DATABASE_URL   | SQLite file path           | file:./dev.db           |
| JWT_SECRET     | Secret key for JWT signing | _(must change in prod)_ |
| JWT_EXPIRES_IN | Token expiration duration  | 24h                     |
| PORT           | Backend server port        | 3000                    |
| FRONTEND_URL   | CORS allowed origin        | http://localhost:4200   |

## Tradeoffs

- **SQLite vs PostgreSQL**: SQLite simplifies deployment and evaluation but lacks concurrent write scaling. Acceptable for a single-building system.
- **In-memory raffle lock vs database lock**: The concurrency guard uses a boolean flag in the service, which works for single-instance deployment. A distributed setup would need a database-level lock.
- **localStorage for JWT**: Simple but vulnerable to XSS. HttpOnly cookies would be more secure for production.
- **Vitest over Karma**: Angular 21 natively supports Vitest via `@angular/build:unit-test`, providing faster execution and modern testing APIs.

## Tech Stack

| Layer      | Technology                                       |
| ---------- | ------------------------------------------------ |
| Frontend   | Angular 21, SCSS, Signals, Standalone Components |
| Backend    | Node.js, Express 5, TypeScript                   |
| Database   | SQLite, Prisma ORM                               |
| Auth       | JWT (jsonwebtoken), bcryptjs                     |
| Validation | Zod                                              |
| Real-time  | Socket.IO                                        |
| Scheduler  | node-cron                                        |
| Testing    | Jest (backend), Vitest (frontend)                |
| Deploy     | Docker, docker-compose, nginx                    |
