import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn } from '@angular/common/http';
import { HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { of } from 'rxjs';
import { credentialsInterceptor } from './credentials-interceptor';
import { environment } from '../../environments/environment';

describe('credentialsInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => credentialsInterceptor(req, next));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should set withCredentials for api requests', () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/api/character`);
    let forwarded: HttpRequest<unknown> | null = null;
    const next: HttpHandlerFn = (request) => {
      forwarded = request;
      return of({} as HttpEvent<unknown>);
    };

    interceptor(req, next).subscribe();

    expect(forwarded).toBeTruthy();
    expect(forwarded?.withCredentials).toBe(true);
  });

  it('should keep request unchanged for non-api requests', () => {
    const req = new HttpRequest('GET', `${environment.apiUrl}/loginattempt`);
    let forwarded: HttpRequest<unknown> | null = null;
    const next: HttpHandlerFn = (request) => {
      forwarded = request;
      return of({} as HttpEvent<unknown>);
    };

    interceptor(req, next).subscribe();

    expect(forwarded).toBe(req);
    expect(forwarded?.withCredentials).toBe(false);
  });
});
