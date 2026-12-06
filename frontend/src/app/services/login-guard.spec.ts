import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { LoginGuard } from './login-guard';
import { AuthService } from './auth.service';

describe('LoginGuard', () => {
  let guard: LoginGuard;
  let authServiceMock: { isLoggedIn$: BehaviorSubject<boolean> };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    authServiceMock = {
      isLoggedIn$: new BehaviorSubject<boolean>(false)
    };
    routerMock = {
      navigate: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        LoginGuard,
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    guard = TestBed.inject(LoginGuard);
  });

  it('should allow activation when user is logged out', () => {
    authServiceMock.isLoggedIn$.next(false);

    const result = guard.canActivate();

    expect(result).toBe(true);
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should redirect to dashboard when user is logged in', () => {
    authServiceMock.isLoggedIn$.next(true);

    const result = guard.canActivate();

    expect(result).toBe(false);
    expect(routerMock.navigate).toHaveBeenCalledTimes(1);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/dashboard']);
  });
});
