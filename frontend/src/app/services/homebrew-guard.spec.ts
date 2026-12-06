import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { HomebrewGuard } from './homebrew-guard';
import { AuthService } from './auth.service';

describe('HomebrewGuard', () => {
  let guard: HomebrewGuard;
  let authServiceMock: { isHomebrewer$: BehaviorSubject<boolean> };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    authServiceMock = {
      isHomebrewer$: new BehaviorSubject<boolean>(false)
    };
    routerMock = {
      navigate: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        HomebrewGuard,
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    guard = TestBed.inject(HomebrewGuard);
  });

  it('should return homebrewer observable when user is a homebrewer', () => {
    authServiceMock.isHomebrewer$.next(true);

    const result = guard.canActivate();

    expect(result).toBe(authServiceMock.isHomebrewer$);
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should navigate to login when user is not a homebrewer', () => {
    authServiceMock.isHomebrewer$.next(false);

    const result = guard.canActivate();

    expect(result).toBe(authServiceMock.isHomebrewer$);
    expect(routerMock.navigate).toHaveBeenCalledTimes(1);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });
});
