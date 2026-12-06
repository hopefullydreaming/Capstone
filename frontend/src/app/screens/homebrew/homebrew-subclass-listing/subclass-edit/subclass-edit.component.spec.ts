import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubclassEditComponent } from './subclass-edit.component';

describe('SubclassEditComponent', () => {
  let component: SubclassEditComponent;
  let fixture: ComponentFixture<SubclassEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubclassEditComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SubclassEditComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
