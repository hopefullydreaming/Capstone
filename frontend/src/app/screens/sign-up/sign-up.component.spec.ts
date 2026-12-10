import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { SignUpComponent } from './sign-up.component';
import { AuthService } from '../../services/auth.service';

describe('SignUpComponent', () => {
  let component: SignUpComponent;
  let fixture: ComponentFixture<SignUpComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let authServiceMock: {
    signup: ReturnType<typeof vi.fn>;
    isLoggedIn: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };
    authServiceMock = {
      signup: vi.fn(() => of({})),
      isLoggedIn: vi.fn(() => true)
    };

    await TestBed.configureTestingModule({
      imports: [SignUpComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SignUpComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to login screen', () => {
    component.goToLogin();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should navigate to login screen repeatedly', () => {
    component.goToLogin();
    component.goToLogin();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });

  it('should submit signup and navigate to dashboard when authenticated', () => {
    component.form.patchValue({ username: 'user', email: 'mail@test.com', password: 'pass' });

    component.submit();

    expect(authServiceMock.signup).toHaveBeenCalledWith({ username: 'user', email: 'mail@test.com', password: 'pass' });
    expect(routerMock.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should set error message when signup fails', () => {
    authServiceMock.signup.mockReturnValueOnce(throwError(() => ({ error: 'Email in use' })));
    component.form.patchValue({ username: 'user', email: 'mail@test.com', password: 'pass' });

    component.submit();

    expect(component.errorMsg()).toBe('Email in use');
  });
});
