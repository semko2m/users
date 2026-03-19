# Deskbird — Senior Full-Stack Engineer Tech Challenge

A full-stack user management application built as part of the deskbird engineering take-home challenge.

---

## What Was Built

A clean, production-style full-stack app that demonstrates:

- **JWT-based authentication** (login with email + password)
- **Role-based access control** (admin vs. user)
- **User management UI** — view, create, edit, delete users (admin), edit own profile (any user)
- **Seeded admin account** on first startup
- **OpenAPI-driven frontend** — all types and HTTP services are auto-generated from the backend Swagger spec
- **Fully containerised** with Docker Compose

Plus **bonus features** — see [Bonus Features](#bonus-features) below.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 21, NGRX Signals 21, PrimeNG 21, standalone components, OnPush |
| Backend | NestJS 11, TypeORM 0.3, PostgreSQL 16, Passport-JWT, bcrypt |
| Infra | Docker Compose, nginx (frontend), pgAdmin (dev convenience) |
| Testing | Jest 29 (backend · 11 tests), Vitest 3 (frontend · 13 tests) |
| Type safety | `openapi-typescript-codegen` — generates Angular services + DTOs from live Swagger spec |

---

## Getting Started

### Prerequisites
- Docker + Docker Compose

### Run the full stack

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| App (frontend) | http://localhost:4200 |
| API (Swagger) | http://localhost:3000/api/docs |
| pgAdmin | http://localhost:5050 |

pgAdmin login: `admin@admin.com` / `password`

### Run locally (without Docker)

**Backend** — requires a running PostgreSQL instance (or `docker compose up postgres`):

```bash
cd deskbird-be
npm install
npm run start:dev
# → http://localhost:3000/api/docs
```

**Frontend:**

```bash
cd deskbird-fe
npm install
npm start
# → http://localhost:4200  (proxies /api → localhost:3000)
```

---

## Default Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@deskbird.com | Admin1234! |

The admin account is seeded automatically on first startup. Regular users can be added via the "Add User" button (admin) or directly through Swagger at `POST /api/users`.

---

## Feature Walkthrough

### Login
Navigate to `/login`. Enter email and password. On success a JWT is issued, stored in `localStorage`, and the user is redirected to `/users`.

### User List
All authenticated users can view the full user table with search and role filtering.

- **Regular user** — read-only table, no edit/delete controls visible
- **Admin** — Edit and Delete buttons appear on every row, plus an "Add User" button

### Create User (admin only)
Click "Add User" to open a dialog. Fill in first name, last name, email, password, and role. On submit, `POST /api/users` is called and the new user appears in the table immediately.

### Edit User (admin only)
Click the pencil icon on any row to open a pre-filled dialog. On Save, `PATCH /api/users/:id` is sent and the row updates in place.

### Delete User (admin only)
Click the trash icon — a confirmation dialog appears before executing. Deletion is a **soft delete** (`deletedAt` is set, data is preserved in the DB). HTTP 204 No Content.

### Edit Own Profile (any user)
Click your name/email in the top bar to open "My Profile". Update first name, last name, or email. Role cannot be changed here (admin-only operation). Calls `PATCH /api/users/me`.

### API protection
- All `/api/users` endpoints require a valid JWT (`Authorization: Bearer <token>`)
- Admin-only endpoints return `403 Forbidden` if the caller's role is not `admin`

---

## Project Structure

```
deskbird/
├── docker-compose.yml              # postgres · api · web (nginx) · pgadmin
├── USE_CASES.md                    # UC-01..UC-08 with test mappings
├── CLAUDE.md                       # AI-assistant context file
├── deskbird-be/
│   ├── src/
│   │   ├── main.ts                 # Bootstrap: global prefix, Swagger, CORS, ValidationPipe
│   │   ├── app.module.ts           # Root module (TypeORM + ConfigModule)
│   │   ├── shared/
│   │   │   ├── base.entity.ts      # UUID PK, createdAt, updatedAt, deletedAt
│   │   │   └── base.dto.ts         # Shared DTO base with @Expose()
│   │   └── modules/
│   │       ├── auth/               # POST /api/auth/login, JWT strategy, guards, decorators
│   │       └── users/              # Full CRUD + /me profile endpoint, seed on startup
│   ├── .env.development
│   └── Dockerfile
└── deskbird-fe/
    ├── src/app/
    │   ├── api-backend/            # AUTO-GENERATED — do not edit by hand
    │   │   └── src/
    │   │       ├── models/         # UserDto, CreateUserDto, UpdateUserDto, UpdateProfileDto, LoginDto, LoginResponseDto
    │   │       └── services/       # AuthService, UsersService (typed Angular HTTP services)
    │   ├── app.config.ts           # provideHttpClient + authInterceptor, PrimeNG Aura theme
    │   ├── app.routes.ts           # /login (public), /users (auth guarded, lazy)
    │   ├── auth/
    │   │   ├── auth.store.ts       # signalStore: token, currentUser, login(), logout(), updateProfile()
    │   │   └── login/              # PrimeNG Card + InputText + Password + Button
    │   ├── users/
    │   │   ├── users.store.ts      # signalStore: users[], searchQuery, roleFilter, full CRUD, computed filteredUsers
    │   │   ├── user-list/          # p-table with search/filter bar, role-aware action buttons
    │   │   ├── edit-user-dialog/   # p-dialog: edit any user (admin)
    │   │   ├── create-user-dialog/ # p-dialog: add user with role select (admin)
    │   │   └── profile-dialog/     # p-dialog: edit own profile (any user)
    │   ├── guards/
    │   │   └── auth.guard.ts       # Redirects to /login if no token in localStorage
    │   └── shared/
    │       ├── services/           # authInterceptor (Bearer token), NotificationService (toasts)
    │       └── state/              # withRequestStatus() signal store feature (isPending/isFulfilled/error)
    ├── scripts/
    │   └── generate-backend-api.sh # Fetches Swagger JSON → runs openapi-typescript-codegen
    ├── vitest.config.ts            # Vitest + @analogjs/vite-plugin-angular
    ├── nginx.conf                  # SPA fallback + /api proxy to backend
    └── Dockerfile                  # Multi-stage: node build (Angular CLI) → nginx serve
```

---

## API Reference

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | — | — | Returns `{ access_token }` |
| `GET` | `/api/users` | JWT | any | Returns all non-deleted users |
| `POST` | `/api/users` | JWT | admin | Creates a new user |
| `PATCH` | `/api/users/me` | JWT | any | Updates own profile (no role change) |
| `PATCH` | `/api/users/:id` | JWT | admin | Updates any user (including role) |
| `DELETE` | `/api/users/:id` | JWT | admin | Soft-deletes a user (HTTP 204) |

Full interactive docs at `http://localhost:3000/api/docs` (Swagger UI with Bearer auth).

---

## OpenAPI Code Generation

The frontend has **no hand-written HTTP services or DTO interfaces**. All types and Angular services are generated from the live backend Swagger spec:

```bash
cd deskbird-fe
npm run generate:backend-api
# Fetches http://localhost:3000/api/docs-json
# Writes to src/app/api-backend/src/
```

This ensures the frontend and backend are always in sync — changing a DTO on the backend and re-running the script automatically updates the frontend types.

---

## Tests

```bash
# Backend (Jest) — 11 tests covering UC-01..UC-08
cd deskbird-be && npm test

# Frontend (Vitest) — 13 tests (UC-01..UC-08 + B1..B5 + error handling)
cd deskbird-fe && npm test

# Frontend coverage report
cd deskbird-fe && npm run test:coverage
```

Each test is annotated with its use case reference (e.g. `// UC-01`, `// B1`). See `USE_CASES.md` for the full mapping.

---

## Use Cases

| # | Actor | Scenario | Expected Outcome |
|---|---|---|---|
| UC-01 | Any user | Login with valid credentials | JWT issued, redirect to `/users` |
| UC-02 | Any user | Login with wrong credentials | Error shown, stays on login |
| UC-03 | Regular user | View user list | Table shown, no action buttons |
| UC-04 | Admin | View user list | Table shown with Edit + Delete per row |
| UC-05 | Admin | Edit a user | Dialog opens, save updates the row |
| UC-06 | Regular user | `PATCH /api/users/:id` directly | `403 Forbidden` |
| UC-07 | Anonymous | Navigate to `/users` | Redirected to `/login` |
| UC-08 | System | First startup | `admin@deskbird.com` seeded automatically |

---

## Bonus Features

### B1 — Create User (admin)
Admin can add new users via the "Add User" button (top-right of the page). A dialog collects first name, last name, email, password, and role. The new user appears in the table immediately on success.

- **Backend**: `POST /api/users` — admin-only, returns the created `UserDto`. Duplicate email returns `409 Conflict`.
- **Frontend**: `CreateUserDialogComponent` + `UsersStore.createUser()` via `rxMethod` with `exhaustMap`.

### B2 — Delete User (admin)
Admin can delete users via the trash icon on each table row. A PrimeNG confirmation dialog appears before executing. Deletion is a **soft delete** — the `deletedAt` column is set, data is preserved in the DB.

- **Backend**: `DELETE /api/users/:id` — admin-only, HTTP 204 No Content.
- **Frontend**: `ConfirmationService` triggers the confirmation prompt, then calls `UsersStore.deleteUser()`. The row is removed from store state immediately.

### B3 — Toast Notifications
All user-facing actions produce feedback toasts via PrimeNG `Toast`:
- Login, create, update, delete, profile update → success toast
- Any API error → error toast with the server's message

**Architecture**: `NotificationService` wraps PrimeNG `MessageService` and is injected into both stores via `inject()` inside `withMethods()`. `MessageService` is provided globally in `app.config.ts`.

### B4 — Search & Filter
A live search input and role dropdown sit above the user table. Filtering is **client-side** using a `computed` signal — no extra API calls on every keystroke.

```typescript
filteredUsers = computed(() => {
  // filter users() by searchQuery (name / email) and roleFilter (admin | user | all)
})
```

A live count badge (`X / Y users`) updates in real time.

### B5 — Edit Own Profile (any user)
Any logged-in user can click their name/email in the top bar to open "My Profile". They can update first name, last name, and email — but **not** their role (admin-only operation).

- **Backend**: `PATCH /api/users/me` — uses the `@CurrentUser()` decorator to extract the user ID from the JWT payload. Route is declared before `/:id` to avoid routing conflict.
- **Frontend**: `ProfileDialogComponent` calls `AuthStore.updateProfile()`, which merges the updated user back into `currentUser` state and `localStorage`.
