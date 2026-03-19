import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { exhaustMap, pipe, switchMap, tap } from 'rxjs';
import { AuthService } from '../api-backend/src/services/AuthService';
import { UsersService } from '../api-backend/src/services/UsersService';
import { UserDto } from '../api-backend/src/models/UserDto';
import { UpdateProfileDto } from '../api-backend/src/models/UpdateProfileDto';
import { NotificationService } from '../shared/services/notification.service';
import {
  setError,
  setFulfilled,
  setPending,
  withRequestStatus,
} from '../shared/state/request-status.feature';

const TOKEN_KEY = 'deskbird-token';
const USER_KEY = 'deskbird-user';

export type AuthState = {
  currentUser: UserDto | null;
  token: string | null;
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState<AuthState>({
    currentUser: loadUserFromStorage(),
    token: loadTokenFromStorage(),
  }),
  withRequestStatus(),
  withMethods(
    (
      store,
      authService = inject(AuthService),
      usersService = inject(UsersService),
      notifications = inject(NotificationService),
      router = inject(Router),
    ) => ({
      login: rxMethod<{ email: string; password: string }>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap(({ email, password }) =>
            authService.authControllerLogin({ email, password }).pipe(
              tapResponse({
                next: ({ access_token }) => {
                  const user = parseJwtPayload(access_token);
                  localStorage.setItem(TOKEN_KEY, access_token);
                  localStorage.setItem(USER_KEY, JSON.stringify(user));
                  patchState(store, { currentUser: user, token: access_token }, setFulfilled());
                  notifications.success('Welcome back!', user.email);
                  void router.navigate(['/users']);
                },
                error: (err: { error?: { message?: string } }) => {
                  patchState(store, setError(err?.error?.message ?? 'Login failed'));
                },
              }),
            ),
          ),
        ),
      ),

      updateProfile: rxMethod<UpdateProfileDto>(
        pipe(
          tap(() => patchState(store, setPending())),
          switchMap((payload) =>
            usersService.usersControllerUpdateProfile(payload).pipe(
              tapResponse({
                next: (updated) => {
                  const merged: UserDto = { ...store.currentUser()!, ...updated };
                  localStorage.setItem(USER_KEY, JSON.stringify(merged));
                  patchState(store, { currentUser: merged }, setFulfilled());
                  notifications.success('Profile updated', 'Your profile has been saved.');
                },
                error: (err: { error?: { message?: string } }) => {
                  const msg = err?.error?.message ?? 'Failed to update profile';
                  patchState(store, setError(msg));
                  notifications.error('Error', msg);
                },
              }),
            ),
          ),
        ),
      ),

      logout(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        patchState(store, { currentUser: null, token: null });
        void router.navigate(['/login']);
      },
    }),
  ),
);

function loadTokenFromStorage(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function loadUserFromStorage(): UserDto | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserDto;
  } catch {
    return null;
  }
}

function parseJwtPayload(token: string): UserDto {
  const base64 = token.split('.')[1];
  const decoded = JSON.parse(atob(base64));
  return {
    id: decoded.sub,
    email: decoded.email,
    role: decoded.role as UserDto.role,
    firstName: '',
    lastName: '',
    createdAt: '',
    updatedAt: '',
  };
}
