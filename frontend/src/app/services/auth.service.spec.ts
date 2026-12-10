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

  it('should call signup endpoint and keep homebrew id -1 when missing', () => {
    service.signup({ email: 'nohb@a.com', password: 'pass' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/signupattempt`);
    expect(req.request.method).toBe('POST');
    req.flush({ username: 'NoHB' });

    expect(service.isLoggedIn$?.value).toBe(true);
    expect(service.userName$?.value).toBe('NoHB');
    expect(service.isHomebrewer$?.value).toBe(false);
    expect(service.homebrewId$?.value).toBe(-1);
  });

  it('should call login endpoint and set homebrewer state when id is present', () => {
    service.login({ email: 'hb@a.com', password: 'pass' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/loginattempt`);
    expect(req.request.method).toBe('POST');
    req.flush({ username: 'HB', homebrew_row_id: 2 });

    expect(service.isLoggedIn$?.value).toBe(true);
    expect(service.userName$?.value).toBe('HB');
    expect(service.isHomebrewer$?.value).toBe(true);
    expect(service.homebrewId$?.value).toBe(2);
  });

  it('should still reset session state on logout after non-default values', () => {
    service.isLoggedIn$.next(true);
    service.userName$.next('Dora');
    service.isHomebrewer$.next(true);
    service.homebrewId$.next(22);

    service.logout({ reason: 'manual' }).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/logout`);
    expect(req.request.body).toEqual({ reason: 'manual' });
    req.flush({ ok: true });

    expect(service.isLoggedIn$?.value).toBe(false);
    expect(service.userName$?.value).toBe(null);
    expect(service.isHomebrewer$?.value).toBe(false);
    expect(service.homebrewId$?.value).toBe(-1);
  });

  it('should set session values from loadCurrentUser on success', () => {
    let result: any;

    service.loadCurrentUser().subscribe(val => {
      result = val;
    });

    const req = httpMock.expectOne(`${baseUrl}/api/username`);
    expect(req.request.method).toBe('GET');
    req.flush({ username: 'Loaded', homebrew_row_id: null });

    expect(result).toEqual({ username: 'Loaded', homebrew_row_id: null });
    expect(service.isLoggedIn$?.value).toBe(true);
    expect(service.userName$?.value).toBe('Loaded');
  });

  it('should call password and homebrew endpoints with alternate payloads', () => {
    service.homebrewApply({ arguments: 'y', extra: true }).subscribe();
    service.resetPassword({ token: 't2', newPassword: 'new2' }).subscribe();
    service.setPassword({ newPassword: 'new3' }).subscribe();
    service.forgotPassword('user2@test.com').subscribe();

    const applyReq = httpMock.expectOne(`${baseUrl}/api/homebrew-apply`);
    expect(applyReq.request.body).toEqual({ arguments: 'y', extra: true });
    applyReq.flush({ message: 'ok' });

    const resetReq = httpMock.expectOne(`${baseUrl}/reset-password`);
    expect(resetReq.request.body).toEqual({ token: 't2', newPassword: 'new2' });
    resetReq.flush({});

    const setReq = httpMock.expectOne(`${baseUrl}/api/set-password`);
    expect(setReq.request.body).toEqual({ newPassword: 'new3' });
    setReq.flush({});

    const forgotReq = httpMock.expectOne(`${baseUrl}/forgot-password`);
    expect(forgotReq.request.body).toEqual({ email: 'user2@test.com' });
    forgotReq.flush({});
  });
});
