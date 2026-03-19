import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthStore } from './auth.store';
import { AuthService } from '../api-backend/src/services/AuthService';
import { UsersService } from '../api-backend/src/services/UsersService';

// Minimal JWT: { sub: '1', email: 'admin@deskbird.com', role: 'admin' }
const MOCK_JWT =
  'eyJhbGciOiJIUzI1NiJ9.' +
  btoa(JSON.stringify({ sub: '1', email: 'admin@deskbird.com', role: 'admin' })) +
  '.signature';

describe('AuthStore', () => {
  let store: InstanceType<typeof AuthStore>;
  let mockAuthService: { authControllerLogin: ReturnType<typeof vi.fn> };
  let mockUsersService: { usersControllerUpdateProfile: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();

    mockAuthService = { authControllerLogin: vi.fn() };
    mockUsersService = { usersControllerUpdateProfile: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        MessageService,
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsersService, useValue: mockUsersService },
      ],
    });

    store = TestBed.inject(AuthStore);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  // UC-01: Login (happy path)
  it('UC-01: should store token and user on successful login', () => {
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    mockAuthService.authControllerLogin.mockReturnValue(of({ access_token: MOCK_JWT }));

    store.login({ email: 'admin@deskbird.com', password: 'Admin1234!' });

    expect(mockAuthService.authControllerLogin).toHaveBeenCalledWith({
      email: 'admin@deskbird.com',
      password: 'Admin1234!',
    });
    expect(store.token()).toBe(MOCK_JWT);
    expect(store.currentUser()?.email).toBe('admin@deskbird.com');
    expect(store.currentUser()?.role).toBe('admin');
    expect(localStorage.getItem('deskbird-token')).toBe(MOCK_JWT);
    expect(router.navigate).toHaveBeenCalledWith(['/users']);
  });

  // UC-02: Login (bad credentials)
  it('UC-02: should set error on failed login', () => {
    mockAuthService.authControllerLogin.mockReturnValue(
      throwError(() => ({ error: { message: 'Invalid credentials' } })),
    );

    store.login({ email: 'bad@deskbird.com', password: 'wrong' });

    expect(store.error()).toBeTruthy();
    expect(store.token()).toBeNull();
  });

  // UC-07: logout clears state
  it('UC-07: should clear state and navigate to login on logout', () => {
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    localStorage.setItem('deskbird-token', MOCK_JWT);

    store.logout();

    expect(store.token()).toBeNull();
    expect(store.currentUser()).toBeNull();
    expect(localStorage.getItem('deskbird-token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  // B5: Update profile
  it('B5: should update currentUser in store after profile update', () => {
    localStorage.setItem('deskbird-user', JSON.stringify({
      id: '1', email: 'admin@deskbird.com', role: 'admin',
      firstName: 'Admin', lastName: 'User', createdAt: '', updatedAt: '',
    }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        MessageService,
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsersService, useValue: mockUsersService },
      ],
    });
    store = TestBed.inject(AuthStore);

    const updatedUser = { id: '1', email: 'admin@deskbird.com', firstName: 'Updated', lastName: 'Name', role: 'admin', createdAt: '', updatedAt: '' };
    mockUsersService.usersControllerUpdateProfile.mockReturnValue(of(updatedUser));

    store.updateProfile({ firstName: 'Updated', lastName: 'Name' });

    expect(mockUsersService.usersControllerUpdateProfile).toHaveBeenCalledWith({ firstName: 'Updated', lastName: 'Name' });
    expect(store.currentUser()?.firstName).toBe('Updated');
  });
});
