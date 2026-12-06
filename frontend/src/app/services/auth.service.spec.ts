import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { DataService } from './data.service';
import { environment } from '../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: DataService, useValue: {} }
      ]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call signup endpoint and set session state', () => {
    service.signup({ email: 'a@a.com', password: 'pass' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/signupattempt`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBe(true);

    req.flush({ username: 'Alice', homebrew_row_id: 15 });

    expect(service.isLoggedIn$?.value).toBe(true);
    expect(service.userName$?.value).toBe('Alice');
    expect(service.isHomebrewer$?.value).toBe(true);
    expect(service.homebrewId$?.value).toBe(15);
  });

  it('should call login endpoint and set non-homebrewer session state', () => {
    service.login({ email: 'a@a.com', password: 'pass' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/loginattempt`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBe(true);

    req.flush({ username: 'Bob', homebrew_row_id: null });

    expect(service.isLoggedIn$?.value).toBe(true);
    expect(service.userName$?.value).toBe('Bob');
    expect(service.isHomebrewer$?.value).toBe(false);
    expect(service.homebrewId$?.value).toBe(-1);
  });

  it('should reset session state on logout', () => {
    service.isLoggedIn$.next(true);
    service.userName$.next('Carol');
    service.isHomebrewer$.next(true);
    service.homebrewId$.next(3);

    service.logout({}).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/logout`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBe(true);

    req.flush({ ok: true });

    expect(service.isLoggedIn$?.value).toBe(false);
    expect(service.userName$?.value).toBe(null);
    expect(service.isHomebrewer$?.value).toBe(false);
    expect(service.homebrewId$?.value).toBe(-1);
  });

  it('should return null from loadCurrentUser on error', () => {
    let result: any;

    service.loadCurrentUser().subscribe(val => {
      result = val;
    });

    const req = httpMock.expectOne(`${baseUrl}/api/username`);
    expect(req.request.method).toBe('GET');
    req.flush('error', { status: 401, statusText: 'Unauthorized' });

    expect(result).toBe(null);
  });

  it('should call password and homebrew endpoints', () => {
    service.homebrewApply({ arguments: 'x' }).subscribe();
    service.resetPassword({ token: 't', newPassword: 'new' }).subscribe();
    service.setPassword({ newPassword: 'new' }).subscribe();
    service.forgotPassword('mail@test.com').subscribe();

    const applyReq = httpMock.expectOne(`${baseUrl}/api/homebrew-apply`);
    expect(applyReq.request.method).toBe('POST');
    applyReq.flush({ message: 'ok' });

    const resetReq = httpMock.expectOne(`${baseUrl}/reset-password`);
    expect(resetReq.request.method).toBe('POST');
    resetReq.flush({});

    const setReq = httpMock.expectOne(`${baseUrl}/api/set-password`);
    expect(setReq.request.method).toBe('POST');
    setReq.flush({});

    const forgotReq = httpMock.expectOne(`${baseUrl}/forgot-password`);
    expect(forgotReq.request.method).toBe('POST');
    expect(forgotReq.request.body).toEqual({ email: 'mail@test.com' });
    forgotReq.flush({});
  });
});
