import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { ProfileComponent } from './profile.component';
import { AuthService } from '../../services/auth.service';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let authServiceMock: {
    userName: ReturnType<typeof vi.fn>;
    isHomebrewer: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };

    authServiceMock = {
      userName: vi.fn(() => 'Tester'),
      isHomebrewer: vi.fn(() => false)
    };

    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to characters', () => {
    component.toCharacters();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/characters']);
  });

  it('should navigate to characters repeatedly', () => {
    component.toCharacters();
    component.toCharacters();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });

  it('should navigate to reset password', () => {
    component.changePassword();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/reset-password']);
  });

  it('should navigate to reset password from profile again', () => {
    component.changePassword();
    component.toCharacters();
    component.changePassword();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/reset-password']);
  });

  it('should navigate to homebrew apply', () => {
    component.homebrewApply();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/homebrew-apply']);
  });

  it('should navigate to homebrew apply repeatedly', () => {
    component.homebrewApply();
    component.homebrewApply();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });

  it('should navigate to homebrew dashboard', () => {
    component.homebrewNav();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/homebrew/subclasses']);
  });

  it('should navigate to homebrew dashboard after apply action', () => {
    component.homebrewApply();
    component.homebrewNav();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/homebrew/subclasses']);
  });
});
