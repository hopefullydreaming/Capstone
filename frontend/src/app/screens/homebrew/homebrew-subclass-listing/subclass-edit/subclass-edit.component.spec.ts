import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { SubclassEditComponent } from './subclass-edit.component';
import { DataService } from '../../../../services/data.service';

describe('SubclassEditComponent', () => {
  let component: SubclassEditComponent;
  let fixture: ComponentFixture<SubclassEditComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let routeMock: { params: any };
  let dataServiceMock: {
    getClasses: ReturnType<typeof vi.fn>;
    getOneHBSubclasses: ReturnType<typeof vi.fn>;
    getHBClassFeatures: ReturnType<typeof vi.fn>;
    putHBSubclass: ReturnType<typeof vi.fn>;
    postHBSubclass: ReturnType<typeof vi.fn>;
    putHBClassFeature: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };
    routeMock = {
      params: of({})
    };
    dataServiceMock = {
      getClasses: vi.fn(() => of([])),
      getOneHBSubclasses: vi.fn(() => of({})),
      getHBClassFeatures: vi.fn(() => of([])),
      putHBSubclass: vi.fn(() => of({})),
      postHBSubclass: vi.fn(() => of({})),
      putHBClassFeature: vi.fn(() => of({}))
    };

    await TestBed.configureTestingModule({
      imports: [SubclassEditComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: DataService, useValue: dataServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SubclassEditComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load classes on init', () => {
    component.ngOnInit();

    expect(dataServiceMock['getClasses']).toHaveBeenCalled();
  });

  it('should create feature group with disabled level control', () => {
    const group = component.createFeatureGroup({ level: 2, name: 'F1', description: 'Desc' } as any);

    expect(group instanceof FormGroup).toBe(true);
    expect(group.get('level')?.disabled).toBe(true);
    expect(group.get('name')?.value).toBe('F1');
  });

  it('should create feature group with default fallback values', () => {
    const group = component.createFeatureGroup({} as any);

    expect(group.get('row_id')?.value).toBe(1);
    expect(group.get('name')?.value).toBe('');
  });

  it('should toggle feature panel visibility', () => {
    expect(component.showFeatures()).toBe(false);

    component.toggleShowFeatures();
    expect(component.showFeatures()).toBe(true);
  });

  it('should toggle feature panel visibility back to false', () => {
    component.toggleShowFeatures();
    component.toggleShowFeatures();

    expect(component.showFeatures()).toBe(false);
  });

  it('should set error message for invalid submit form', () => {
    component.form.patchValue({ class_row_id: null, name: '', description: '' });

    component.submit();

    expect(component.msg()).toBe('FORM INVAID');
  });

  it('should post new subclass and navigate up', () => {
    component.row_id.set(null);
    component.form.patchValue({ class_row_id: 1, name: 'Arcane Archer', description: 'Subclass desc' });

    component.submit();

    expect(dataServiceMock['postHBSubclass']).toHaveBeenCalledWith({
      class_row_id: 1,
      name: 'Arcane Archer',
      description: 'Subclass desc'
    });
    expect(routerMock.navigate).toHaveBeenCalledWith(['..'], { relativeTo: routeMock });
  });

  it('should update existing subclass and navigate up', () => {
    component.row_id.set(9);
    component.form.patchValue({ class_row_id: 1, name: 'Updated Name', description: 'Updated desc' });

    component.submit();

    expect(dataServiceMock['putHBSubclass']).toHaveBeenCalledWith({
      row_id: 9,
      name: 'Updated Name',
      description: 'Updated desc'
    }, 9);
    expect(routerMock.navigate).toHaveBeenCalledWith(['..'], { relativeTo: routeMock });
  });

  it('should set error message for invalid feature form', () => {
    const invalidFeature = component.createFeatureGroup({ row_id: 1, level: 1, name: '', description: '' } as any);
    component.featureForm = component['fb'].group({ features: component['fb'].array([invalidFeature]) });
    component.classFeatureArray.set(component.featureForm.get('features') as any);

    component.submitFeatures();

    expect(component.msg()).toBe('FORM INVAID');
  });

  it('should update dirty features and navigate up', () => {
    const feature = component.createFeatureGroup({ row_id: 3, level: 1, name: 'Feat', description: 'Old' } as any);
    feature.patchValue({ description: 'New' });
    feature.markAsDirty();

    component.featureForm = component['fb'].group({ features: component['fb'].array([feature]) });
    component.classFeatureArray.set(component.featureForm.get('features') as any);

    component.submitFeatures();

    expect(dataServiceMock['putHBClassFeature']).toHaveBeenCalledWith({
      row_id: 3,
      name: 'Feat',
      description: 'New'
    }, 3);
    expect(routerMock.navigate).toHaveBeenCalledWith(['..'], { relativeTo: routeMock });
  });

  it('should navigate up on cancel', () => {
    component.cancel();

    expect(routerMock.navigate).toHaveBeenCalledWith(['..'], { relativeTo: routeMock });
  });

  it('should navigate up on cancel when called multiple times', () => {
    component.cancel();
    component.cancel();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });
});
