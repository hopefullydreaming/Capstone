import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { AuthGuard } from './auth-guard';
import { AuthService } from './auth.service';

describe('AuthGuard', () => {
  let guard: AuthGuard;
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
        AuthGuard,
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    guard = TestBed.inject(AuthGuard);
  });

  it('should return logged in observable when user is logged in', () => {
    authServiceMock.isLoggedIn$.next(true);

    const result = guard.canActivate();

    expect(result).toBe(authServiceMock.isLoggedIn$);
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should navigate to login when user is not logged in', () => {
    authServiceMock.isLoggedIn$.next(false);

    const result = guard.canActivate();

    expect(result).toBe(authServiceMock.isLoggedIn$);
    expect(routerMock.navigate).toHaveBeenCalledTimes(1);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });
});
