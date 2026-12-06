import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { ResetPasswordComponent } from './reset-password.component';
import { AuthService } from '../../services/auth.service';

describe('ResetPasswordComponent', () => {
  let component: ResetPasswordComponent;
  let fixture: ComponentFixture<ResetPasswordComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let authServiceMock: {
    resetPassword: ReturnType<typeof vi.fn>;
    setPassword: ReturnType<typeof vi.fn>;
  };
  let queryParamMapMock: { get: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };
    authServiceMock = {
      resetPassword: vi.fn(() => of({})),
      setPassword: vi.fn(() => of({}))
    };
    queryParamMapMock = {
      get: vi.fn(() => 'token123')
    };

    await TestBed.configureTestingModule({
      imports: [ResetPasswordComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: queryParamMapMock } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResetPasswordComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should read token from query params on init', () => {
    component.ngOnInit();

    expect(component.token).toBe('token123');
  });

  it('should call resetPassword when token exists', () => {
    component.token = 'token123';
    component.form.patchValue({ newPassword: 'newPass' });

    component.submit();

    expect(authServiceMock.resetPassword).toHaveBeenCalledWith({ token: 'token123', newPassword: 'newPass' });
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login'], { state: { hint: 'Password reset successful. Please log in' } });
  });

  it('should call setPassword when token is empty', () => {
    component.token = '';
    component.form.patchValue({ newPassword: 'newPass' });

    component.submit();

    expect(authServiceMock.setPassword).toHaveBeenCalledWith({ newPassword: 'newPass' });
    expect(routerMock.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should set error message for resetPassword errors', () => {
    component.token = 'token123';
    authServiceMock.resetPassword.mockReturnValueOnce(throwError(() => ({ error: 'Invalid token' })));
    component.form.patchValue({ newPassword: 'newPass' });

    component.submit();

    expect(component.errorMsg()).toBe('Invalid token');
  });

  it('should set error message for setPassword errors', () => {
    component.token = '';
    authServiceMock.setPassword.mockReturnValueOnce(throwError(() => ({ error: 'Failed update' })));
    component.form.patchValue({ newPassword: 'newPass' });

    component.submit();

    expect(component.errorMsg()).toBe('Failed update');
  });
});
