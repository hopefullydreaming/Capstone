import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let authServiceMock: {
    login: ReturnType<typeof vi.fn>;
    isLoggedIn: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };
    authServiceMock = {
      login: vi.fn(() => of({})),
      isLoggedIn: vi.fn(() => true)
    };

    history.replaceState({ hint: 'Use your account' }, '');

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load hint from navigation state', () => {
    component.ngOnInit();

    expect(component.hintMsg()).toBe('Use your account');
  });

  it('should clear hint when navigation state has no hint', () => {
    history.replaceState({}, '');

    component.ngOnInit();

    expect(component.hintMsg()).toBe(undefined);
  });

  it('should navigate to sign up screen', () => {
    component.goToSignUp();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/signup']);
  });

  it('should navigate to sign up screen repeatedly', () => {
    component.goToSignUp();
    component.goToSignUp();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });

  it('should navigate to forgot password screen', () => {
    component.forgotPassword();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/forgot-password']);
  });

  it('should navigate to forgot password screen repeatedly', () => {
    component.forgotPassword();
    component.forgotPassword();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });

  it('should submit login and navigate to dashboard when authenticated', () => {
    component.form.patchValue({ email: 'mail@test.com', password: 'pass' });

    component.submit();

    expect(authServiceMock.login).toHaveBeenCalledWith({ email: 'mail@test.com', password: 'pass' });
    expect(routerMock.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should set error message when login fails', () => {
    authServiceMock.login.mockReturnValueOnce(throwError(() => ({ error: 'Bad credentials' })));
    component.form.patchValue({ email: 'mail@test.com', password: 'bad' });

    component.submit();

    expect(component.errorMsg()).toBe('Bad credentials');
  });
});
