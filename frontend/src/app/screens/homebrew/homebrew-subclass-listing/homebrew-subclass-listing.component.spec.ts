import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';

import { HomebrewSubclassListingComponent } from './homebrew-subclass-listing.component';
import { DataService } from '../../../services/data.service';

describe('HomebrewSubclassListingComponent', () => {
  let component: HomebrewSubclassListingComponent;
  let fixture: ComponentFixture<HomebrewSubclassListingComponent>;
  let routerEvents$: Subject<any>;
  let routerMock: { navigate: ReturnType<typeof vi.fn>; events: Subject<any> };
  let routeMock: { firstChild: any };
  let dataServiceMock: {
    getHBSubclasses: ReturnType<typeof vi.fn>;
    deleteHBSublcass: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routerEvents$ = new Subject<any>();
    routerMock = {
      navigate: vi.fn(),
      events: routerEvents$
    };
    routeMock = { firstChild: null };
    dataServiceMock = {
      getHBSubclasses: vi.fn(() => of([])),
      deleteHBSublcass: vi.fn(() => of({}))
    };

    await TestBed.configureTestingModule({
      imports: [HomebrewSubclassListingComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: DataService, useValue: dataServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomebrewSubclassListingComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should refresh data on init', () => {
    component.ngOnInit();

    expect(dataServiceMock.getHBSubclasses).toHaveBeenCalled();
  });

  it('should navigate and toggle drawer when editing row', () => {
    const wasVisible = component.visible();

    component.editRow(4);

    expect(routerMock.navigate).toHaveBeenCalledWith([4], { relativeTo: routeMock });
    expect(component.visible()).toBe(!wasVisible);
  });

  it('should navigate and toggle drawer when adding row', () => {
    const wasVisible = component.visible();

    component.addRow();

    expect(routerMock.navigate).toHaveBeenCalledWith(['add'], { relativeTo: routeMock });
    expect(component.visible()).toBe(!wasVisible);
  });

  it('should delete row and refresh data', () => {
    const refreshSpy = vi.spyOn(component, 'refreshData');

    component.deleteRow(7);

    expect(dataServiceMock.deleteHBSublcass).toHaveBeenCalledWith(7);
    expect(refreshSpy).toHaveBeenCalled();
  });

  it('should close drawer by navigating to current route', () => {
    component.handleDrawerClose();

    expect(routerMock.navigate).toHaveBeenCalledWith(['./'], { relativeTo: routeMock });
  });

  it('should update drawer visibility from navigation events', () => {
    component.visible.set(true);
    routeMock.firstChild = null;

    routerEvents$.next(new NavigationEnd(1, '/homebrew/subclasses/1', '/homebrew/subclasses/1'));

    expect(component.visible()).toBe(false);
  });
});
