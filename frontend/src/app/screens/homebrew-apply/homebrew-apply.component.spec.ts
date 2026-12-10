import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { HomebrewApplyComponent } from './homebrew-apply.component';
import { AuthService } from '../../services/auth.service';

describe('HomebrewApplyComponent', () => {
  let component: HomebrewApplyComponent;
  let fixture: ComponentFixture<HomebrewApplyComponent>;
  let authServiceMock: { homebrewApply: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authServiceMock = {
      homebrewApply: vi.fn(() => of({ message: 'Applied' }))
    };

    await TestBed.configureTestingModule({
      imports: [HomebrewApplyComponent],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: { navigate: vi.fn() } },
        { provide: ActivatedRoute, useValue: { params: of({}) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomebrewApplyComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should submit application and hide form', () => {
    component.form.patchValue({ arguments: 'Please approve my homebrew access.' });

    component.submit();

    expect(authServiceMock.homebrewApply).toHaveBeenCalledWith({ arguments: 'Please approve my homebrew access.' });
    expect(component.msg()).toBe('Applied');
    expect(component.showForm()).toBe(false);
  });

  it('should submit different application text', () => {
    component.form.patchValue({ arguments: 'Second request.' });

    component.submit();

    expect(authServiceMock.homebrewApply).toHaveBeenCalledWith({ arguments: 'Second request.' });
  });
});
