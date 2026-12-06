import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { vi } from 'vitest';

import { HomebrewDashboardComponent } from './homebrew-dashboard.component';
import { AuthService } from '../../services/auth.service';

describe('HomebrewDashboardComponent', () => {
  let component: HomebrewDashboardComponent;
  let fixture: ComponentFixture<HomebrewDashboardComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let routeMock: Record<string, never>;

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };
    routeMock = {};

    await TestBed.configureTestingModule({
      imports: [HomebrewDashboardComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: AuthService, useValue: { userName: vi.fn(() => 'Tester') } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomebrewDashboardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to classes', () => {
    component.toClasses();

    expect(routerMock.navigate).toHaveBeenCalledWith(['classes'], { relativeTo: routeMock });
  });

  it('should navigate to subclasses', () => {
    component.toSubclasses();

    expect(routerMock.navigate).toHaveBeenCalledWith(['subclasses'], { relativeTo: routeMock });
  });

  it('should navigate to species', () => {
    component.toSpecies();

    expect(routerMock.navigate).toHaveBeenCalledWith(['species'], { relativeTo: routeMock });
  });

  it('should navigate to subspecies', () => {
    component.toSubspecies();

    expect(routerMock.navigate).toHaveBeenCalledWith(['subspecies'], { relativeTo: routeMock });
  });
});
