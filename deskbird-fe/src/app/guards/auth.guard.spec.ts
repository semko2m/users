import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  function createTestBed() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  }

  // UC-07: unauthenticated access is blocked
  it('UC-07: should redirect to /login when no token', () => {
    localStorage.clear();
    createTestBed();

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any),
    ) as boolean | UrlTree;

    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/login');
  });

  // Authenticated user passes through
  it('should allow access when token exists', () => {
    localStorage.clear();
    localStorage.setItem('deskbird-token', 'valid.jwt.token');
    createTestBed();

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any),
    ) as boolean | UrlTree;

    expect(result).toBe(true);
  });
});
