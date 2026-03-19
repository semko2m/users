import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { of, throwError } from 'rxjs';
import { UsersStore } from './users.store';
import { UsersService } from '../api-backend/src/services/UsersService';
import { UserDto } from '../api-backend/src/models/UserDto';
import { CreateUserDto } from '../api-backend/src/models/CreateUserDto';

const mockUsers: UserDto[] = [
  { id: '1', email: 'admin@deskbird.com', firstName: 'Admin', lastName: 'User', role: UserDto.role.ADMIN, createdAt: '', updatedAt: '' },
  { id: '2', email: 'user@deskbird.com', firstName: 'Regular', lastName: 'User', role: UserDto.role.USER, createdAt: '', updatedAt: '' },
];

function makeMockUsersService() {
  return {
    usersControllerFindAll: vi.fn().mockReturnValue(of(mockUsers)),
    usersControllerCreate: vi.fn(),
    usersControllerUpdate: vi.fn(),
    usersControllerRemove: vi.fn(),
    usersControllerUpdateProfile: vi.fn(),
  };
}

describe('UsersStore', () => {
  let store: InstanceType<typeof UsersStore>;
  let mockService: ReturnType<typeof makeMockUsersService>;

  beforeEach(() => {
    TestBed.resetTestingModule();
    mockService = makeMockUsersService();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        MessageService,
        { provide: UsersService, useValue: mockService },
      ],
    });
    store = TestBed.inject(UsersStore);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // UC-03/UC-04: Load users
  it('UC-03/UC-04: should load users into store', () => {
    store.loadUsers();
    expect(mockService.usersControllerFindAll).toHaveBeenCalled();
    expect(store.users()).toEqual(mockUsers);
    expect(store.isFulfilled()).toBe(true);
  });

  // UC-05: Admin edits user
  it('UC-05: should update user in store after update', () => {
    store.loadUsers();
    const updated = { ...mockUsers[1], firstName: 'Updated' };
    mockService.usersControllerUpdate.mockReturnValue(of(updated));

    store.updateUser({ id: '2', payload: { firstName: 'Updated' } });

    expect(mockService.usersControllerUpdate).toHaveBeenCalledWith('2', { firstName: 'Updated' });
    const found = store.users().find((u) => u.id === '2');
    expect(found?.firstName).toBe('Updated');
  });

  // B1: Create user
  it('B1: should add created user to store', () => {
    store.loadUsers();
    const newUser: UserDto = { id: '3', email: 'new@deskbird.com', firstName: 'New', lastName: 'User', role: UserDto.role.USER, createdAt: '', updatedAt: '' };
    mockService.usersControllerCreate.mockReturnValue(of(newUser));

    store.createUser({ email: 'new@deskbird.com', password: 'Pass123!', firstName: 'New', lastName: 'User', role: CreateUserDto.role.USER });

    expect(mockService.usersControllerCreate).toHaveBeenCalled();
    expect(store.users()).toHaveLength(3);
    expect(store.users().find((u) => u.id === '3')).toBeTruthy();
  });

  // B2: Delete user
  it('B2: should remove deleted user from store', () => {
    store.loadUsers();
    mockService.usersControllerRemove.mockReturnValue(of(void 0));

    store.deleteUser('2');

    expect(mockService.usersControllerRemove).toHaveBeenCalledWith('2');
    expect(store.users()).toHaveLength(1);
    expect(store.users().find((u) => u.id === '2')).toBeUndefined();
  });

  // B4: Search filter
  it('B4: should filter users by search query', () => {
    store.loadUsers();

    store.setSearchQuery('admin');
    expect(store.filteredUsers()).toHaveLength(1);
    expect(store.filteredUsers()[0].email).toBe('admin@deskbird.com');
  });

  // B4: Role filter
  it('B4: should filter users by role', () => {
    store.loadUsers();

    store.setRoleFilter(UserDto.role.USER);
    expect(store.filteredUsers()).toHaveLength(1);
    expect(store.filteredUsers()[0].role).toBe('user');
  });

  // Error handling
  it('should set error state when load fails', () => {
    mockService.usersControllerFindAll.mockReturnValue(throwError(() => ({ error: { message: 'Server error' } })));

    store.loadUsers();

    expect(store.error()).toBe('Server error');
  });
});
