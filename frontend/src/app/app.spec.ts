import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { App } from './app';
import { AuthService } from './services/auth.service';

describe('App', () => {
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let authMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };
    authMock = {
      isLoggedIn: vi.fn(() => false),
      logout: vi.fn(() => of({}))
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: AuthService, useValue: authMock }
      ]
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render app header', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('DND Character Builder');
  });

  it('should navigate to dashboard', () => {
    const fixture = TestBed.createComponent(App);

    fixture.componentInstance.toDashboard();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should navigate to dashboard on repeated calls', () => {
    const fixture = TestBed.createComponent(App);

    fixture.componentInstance.toDashboard();
    fixture.componentInstance.toDashboard();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });

  it('should navigate to profile', () => {
    const fixture = TestBed.createComponent(App);

    fixture.componentInstance.toProfile();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/profile']);
  });

  it('should navigate to profile after other actions', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.toDashboard();
    app.toProfile();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/profile']);
  });

  it('should navigate to login and signup', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.login();
    app.signup();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/signup']);
  });

  it('should navigate to login directly', () => {
    const fixture = TestBed.createComponent(App);

    fixture.componentInstance.login();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should navigate to signup directly', () => {
    const fixture = TestBed.createComponent(App);

    fixture.componentInstance.signup();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/signup']);
  });

  it('should logout and redirect to login', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.logout();

    expect(authMock.logout).toHaveBeenCalledWith({});
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should call logout each time logout is invoked', () => {
    const fixture = TestBed.createComponent(App);

    fixture.componentInstance.logout();
    fixture.componentInstance.logout();

    expect(authMock.logout).toHaveBeenCalledTimes(2);
  });
});
