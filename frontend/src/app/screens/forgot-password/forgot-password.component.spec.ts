import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { ForgotPasswordComponent } from './forgot-password.component';
import { AuthService } from '../../services/auth.service';

describe('ForgotPasswordComponent', () => {
  let component: ForgotPasswordComponent;
  let fixture: ComponentFixture<ForgotPasswordComponent>;
  let authServiceMock: { forgotPassword: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authServiceMock = {
      forgotPassword: vi.fn(() => of({}))
    };

    await TestBed.configureTestingModule({
      imports: [ForgotPasswordComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: { navigate: vi.fn() } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ForgotPasswordComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should submit forgot password request and hide form', () => {
    component.form.patchValue({ email: 'mail@test.com' });

    component.submit();

    expect(authServiceMock.forgotPassword).toHaveBeenCalledWith('mail@test.com');
    expect(component.showForm()).toBe(false);
  });

  it('should submit again with a different email', () => {
    component.form.patchValue({ email: 'another@test.com' });

    component.submit();

    expect(authServiceMock.forgotPassword).toHaveBeenCalledWith('another@test.com');
  });
});
