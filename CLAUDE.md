# Deskbird — CLAUDE.md

## Project Overview
Full-stack user management app built for the deskbird Senior Full-Stack Engineer tech challenge.

**Backend**: NestJS 11 · TypeORM 0.3 · PostgreSQL 16 · JWT (passport-jwt) · bcrypt
**Frontend**: Angular 19 · NGRX Signals 19 · PrimeNG 19 · standalone components · OnPush
**Infra**: Docker Compose (postgres + api + nginx/web + pgadmin)

---

## Directory Structure
```
deskbird/
├── CLAUDE.md
├── USE_CASES.md                  # UC-01..UC-08 with test references
├── docker-compose.yml            # All services
├── deskbird-be/                  # NestJS API
│   └── src/
│       ├── main.ts               # Bootstrap: /api prefix, Swagger, CORS, ValidationPipe
│       ├── app.module.ts         # TypeORM + ConfigModule
│       ├── shared/
│       │   ├── base.entity.ts    # id (UUID), createdAt, updatedAt, deletedAt
│       │   └── base.dto.ts       # id, createdAt, updatedAt with @Expose()
│       └── modules/
│           ├── auth/             # POST /api/auth/login → JWT
│           └── users/            # GET /api/users, PATCH /api/users/:id
└── deskbird-fe/                  # Angular SPA
    └── src/app/
        ├── auth/                 # AuthStore, LoginComponent
        ├── users/                # UsersStore, UserListComponent, EditUserDialogComponent
        ├── guards/               # authGuard (localStorage check)
        └── shared/               # models, services, state features
```

---

## Running the App

### Local development
```bash
# Backend (requires local Postgres or docker-compose up postgres)
cd deskbird-be
npm install
npm run start:dev          # http://localhost:3000/api/docs (Swagger)

# Frontend
cd deskbird-fe
npm install
npm start                  # http://localhost:4200  (proxies /api → localhost:3000)
```

### Full stack via Docker
```bash
docker-compose up --build
# web  → http://localhost:4200
# api  → http://localhost:3000/api/docs
# pgadmin → http://localhost:5050 (admin@admin.com / password)
```

### Tests
```bash
cd deskbird-be && npm test     # Jest — 11 tests
cd deskbird-fe && npm test     # Karma — 7 tests
```

---

## Default Credentials
| Account | Email | Password | Role |
|---|---|---|---|
| Admin | admin@deskbird.com | Admin1234! | admin |

Seeded automatically on first startup via `UsersService.onModuleInit()`.

---

## Key Architectural Decisions

### Backend
- **No Keycloak** — own JWT via `passport-jwt`; token payload: `{ sub, email, role }`
- **JWT expiry** — 28800s (8h), configured via `JWT_EXPIRES_IN` env var
- **Seeding** — `UsersService.onModuleInit()` checks for admin, creates if missing
- **RolesGuard** — reads `@Roles()` metadata; throws 403 if role doesn't match
- **Swagger** — available at `/api/docs`, Bearer auth enabled
- **TypeORM** — `synchronize: true` in dev (auto-migrate schema)

### Frontend
- **AuthStore** (`providedIn: 'root'`) — persists `token` + `user` in `localStorage`
- **Token keys** — `deskbird-token`, `deskbird-user`
- **authInterceptor** — functional `HttpInterceptorFn`, injects `Authorization: Bearer`
- **authGuard** — reads directly from `localStorage` (not store signal) to avoid singleton caching issues in tests
- **PrimeNG theming** — `@primeuix/themes` v2, Aura preset, configured in `app.config.ts`
- **NGRX Signals** — `withRequestStatus()` feature for `isPending / isFulfilled / error`

### Environment
- **Backend env file** — `.env.development` loaded via `ConfigModule` based on `NODE_ENV`
- **Frontend proxy** — `src/proxy.conf.json` forwards `/api` → `http://localhost:3000` in dev
- **Docker** — nginx proxies `/api` to `api:3000`, serves Angular SPA with fallback to `index.html`

---

## API Endpoints

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| POST | /api/auth/login | — | — | Login, returns `access_token` |
| GET | /api/users | JWT | any | List all users |
| PATCH | /api/users/:id | JWT | admin | Update user fields |

---

## Use Cases
See `USE_CASES.md` for full UC-01..UC-08 descriptions and test mappings.

| UC | Summary |
|---|---|
| UC-01 | Login happy path → JWT + redirect to /users |
| UC-02 | Login bad credentials → error shown |
| UC-03 | Regular user sees table, no edit buttons |
| UC-04 | Admin sees table with edit buttons |
| UC-05 | Admin edits user via dialog → PATCH → table updates |
| UC-06 | Regular user PATCH attempt → 403 Forbidden |
| UC-07 | Unauthenticated navigate to /users → redirect to /login |
| UC-08 | admin@deskbird.com seeded on startup |
