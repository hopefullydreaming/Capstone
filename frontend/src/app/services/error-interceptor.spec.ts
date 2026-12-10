import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom, throwError } from 'rxjs';
import { errorInterceptor } from './error-interceptor';

describe('errorInterceptor', () => {
  const routerMock = {
    navigate: vi.fn()
  };

  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => errorInterceptor(req, next));

  beforeEach(() => {
    routerMock.navigate.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: routerMock }]
    });
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should redirect to login on non-username 401 errors', async () => {
    const req = new HttpRequest('GET', '/api/character');
    const err = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized', url: '/api/character' });

    await expect(firstValueFrom(interceptor(req, () => throwError(() => err)))).rejects.toMatchObject({ status: 401 });

    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should not redirect for username check 401 errors', async () => {
    const req = new HttpRequest('GET', '/api/username');
    const err = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized', url: '/api/username' });

    await expect(firstValueFrom(interceptor(req, () => throwError(() => err)))).rejects.toMatchObject({ status: 401 });

    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
});
