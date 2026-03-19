import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { exhaustMap, pipe, switchMap, tap } from 'rxjs';
import { UsersService } from '../api-backend/src/services/UsersService';
import { UserDto } from '../api-backend/src/models/UserDto';
import { CreateUserDto } from '../api-backend/src/models/CreateUserDto';
import { UpdateUserDto } from '../api-backend/src/models/UpdateUserDto';
import { NotificationService } from '../shared/services/notification.service';
import {
  setError,
  setFulfilled,
  setPending,
  withRequestStatus,
} from '../shared/state/request-status.feature';

export type UsersState = {
  users: UserDto[];
  searchQuery: string;
  roleFilter: UserDto.role | 'all';
};

export const UsersStore = signalStore(
  { providedIn: 'root' },
  withState<UsersState>({
    users: [],
    searchQuery: '',
    roleFilter: 'all',
  }),
  withRequestStatus(),
  withComputed(({ users, searchQuery, roleFilter }) => ({
    filteredUsers: computed(() => {
      let result = users();
      const q = searchQuery().trim().toLowerCase();

      if (q) {
        result = result.filter(
          (u) =>
            u.email.toLowerCase().includes(q) ||
            u.firstName.toLowerCase().includes(q) ||
            u.lastName.toLowerCase().includes(q),
        );
      }

      if (roleFilter() !== 'all') {
        result = result.filter((u) => u.role === roleFilter());
      }

      return result;
    }),
  })),
  withMethods(
    (
      store,
      usersService = inject(UsersService),
      notifications = inject(NotificationService),
    ) => ({
      setSearchQuery(searchQuery: string): void {
        patchState(store, { searchQuery });
      },

      setRoleFilter(roleFilter: UserDto.role | 'all'): void {
        patchState(store, { roleFilter });
      },

      loadUsers: rxMethod<void>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap(() =>
            usersService.usersControllerFindAll().pipe(
              tapResponse({
                next: (users) => patchState(store, { users }, setFulfilled()),
                error: (err: { error?: { message?: string } }) => {
                  const msg = err?.error?.message ?? 'Failed to load users';
                  patchState(store, setError(msg));
                  notifications.error('Error', msg);
                },
              }),
            ),
          ),
        ),
      ),

      createUser: rxMethod<CreateUserDto>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap((payload) =>
            usersService.usersControllerCreate(payload).pipe(
              tapResponse({
                next: (created) => {
                  patchState(store, { users: [...store.users(), created] }, setFulfilled());
                  notifications.success('User created', `${created.email} has been added.`);
                },
                error: (err: { error?: { message?: string } }) => {
                  const msg = err?.error?.message ?? 'Failed to create user';
                  patchState(store, setError(msg));
                  notifications.error('Error', msg);
                },
              }),
            ),
          ),
        ),
      ),

      updateUser: rxMethod<{ id: string; payload: UpdateUserDto }>(
        pipe(
          tap(() => patchState(store, setPending())),
          switchMap(({ id, payload }) =>
            usersService.usersControllerUpdate(id, payload).pipe(
              tapResponse({
                next: (updated) => {
                  patchState(store, {
                    users: store.users().map((u) => (u.id === updated.id ? updated : u)),
                  });
                  patchState(store, setFulfilled());
                  notifications.success('User updated', `${updated.email} has been updated.`);
                },
                error: (err: { error?: { message?: string } }) => {
                  const msg = err?.error?.message ?? 'Failed to update user';
                  patchState(store, setError(msg));
                  notifications.error('Error', msg);
                },
              }),
            ),
          ),
        ),
      ),

      deleteUser: rxMethod<string>(
        pipe(
          tap(() => patchState(store, setPending())),
          exhaustMap((id) =>
            usersService.usersControllerRemove(id).pipe(
              tapResponse({
                next: () => {
                  patchState(store, {
                    users: store.users().filter((u) => u.id !== id),
                  });
                  patchState(store, setFulfilled());
                  notifications.success('User deleted', 'The user has been removed.');
                },
                error: (err: { error?: { message?: string } }) => {
                  const msg = err?.error?.message ?? 'Failed to delete user';
                  patchState(store, setError(msg));
                  notifications.error('Error', msg);
                },
              }),
            ),
          ),
        ),
      ),
    }),
  ),
);
