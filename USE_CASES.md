# Deskbird — Use Cases

## UC-01 — Login (happy path)
- **Actor**: Any user (admin or regular)
- **Precondition**: User exists in DB
- **Steps**: Enter email + password → Submit
- **Expected**: JWT issued, redirected to `/users`
- **Test**: `auth.store.spec.ts` — "UC-01: should store token and user on successful login"
- **BE**: `auth.service.spec.ts` — "UC-01: should return JWT on valid credentials"

## UC-02 — Login (bad credentials)
- **Actor**: Any user
- **Steps**: Enter wrong email or password → Submit
- **Expected**: Error message shown, stays on login page
- **Test**: `auth.store.spec.ts` — "UC-02: should set error on failed login"
- **BE**: `auth.service.spec.ts` — "UC-02: should throw UnauthorizedException on wrong password"

## UC-03 — Regular user views user list
- **Actor**: Authenticated user with `role=user`
- **Precondition**: Logged in
- **Expected**: Table of all users, NO edit buttons visible
- **Test**: `users.store.spec.ts` — "UC-03/UC-04: should load users from API"

## UC-04 — Admin views user list
- **Actor**: Authenticated user with `role=admin`
- **Precondition**: Logged in
- **Expected**: Table of all users WITH edit button on each row
- **Test**: `users.store.spec.ts` — "UC-03/UC-04: should load users from API"
- **BE**: `users.controller.spec.ts` — "UC-03/UC-04: should return all users"

## UC-05 — Admin edits a user
- **Actor**: Admin
- **Precondition**: On user list (UC-04)
- **Steps**: Click Edit → Dialog opens with user data → Change fields → Save
- **Expected**: Dialog closes, row updated in table
- **Test**: `users.store.spec.ts` — "UC-05: should update user in store after PATCH"
- **BE**: `users.service.spec.ts` — "UC-05: should update a user"
- **BE**: `users.controller.spec.ts` — "UC-05: should allow admin to update user"

## UC-06 — Regular user cannot edit
- **Actor**: Regular user
- **Steps**: Attempts `PATCH /api/users/:id` directly (no UI button)
- **Expected**: 403 Forbidden from API
- **BE**: `users.controller.spec.ts` — "UC-06: RolesGuard should deny access when user has insufficient role"

## UC-07 — Unauthenticated access blocked
- **Actor**: Anonymous
- **Steps**: Navigate to `/users`
- **Expected**: Redirected to `/login`
- **Test**: `auth.guard.spec.ts` — "UC-07: should redirect to /login when no token"
- **Test**: `auth.store.spec.ts` — "UC-07: should clear state and navigate to login on logout"

## UC-08 — DB seeded with admin
- **Actor**: System on startup
- **Expected**: `admin@deskbird.com / Admin1234!` exists in DB with `role=admin`
- **BE**: `users.service.spec.ts` — "UC-08: should seed admin user if not exists on init"
- **BE**: `users.service.spec.ts` — "UC-08: should not re-seed admin if already exists"
