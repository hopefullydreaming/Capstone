import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomebrewApplyComponent } from './homebrew-apply.component';

describe('HomebrewApplyComponent', () => {
  let component: HomebrewApplyComponent;
  let fixture: ComponentFixture<HomebrewApplyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomebrewApplyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HomebrewApplyComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
