import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { CharacterListingComponent } from './character-listing.component';
import { DataService } from '../../../services/data.service';

describe('CharacterListingComponent', () => {
  let component: CharacterListingComponent;
  let fixture: ComponentFixture<CharacterListingComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let dataServiceMock: {
    getCharacterListing: ReturnType<typeof vi.fn>;
    deleteCharacter: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };

    dataServiceMock = {
      getCharacterListing: vi.fn(() => of([])),
      deleteCharacter: vi.fn(() => of({}))
    };

    await TestBed.configureTestingModule({
      imports: [CharacterListingComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: DataService, useValue: dataServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterListingComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate when character is clicked', () => {
    component.clickCharacter(7);

    expect(routerMock.navigate).toHaveBeenCalledWith(['/character', 7]);
  });

  it('should refresh data on init', () => {
    component.ngOnInit();

    expect(dataServiceMock['getCharacterListing']).toHaveBeenCalled();
  });

  it('should set characters when refreshData succeeds', () => {
    const listing = [{ row_id: 1, name: 'A' }] as any;
    dataServiceMock['getCharacterListing'].mockReturnValueOnce(of(listing));

    component.refreshData();

    expect(component.characters()).toEqual(listing);
  });

  it('should navigate when another character is clicked', () => {
    component.clickCharacter(11);

    expect(routerMock.navigate).toHaveBeenCalledWith(['/character', 11]);
  });

  it('should navigate to new character page', () => {
    component.addCharacter();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/character/new']);
  });

  it('should navigate to new character page repeatedly', () => {
    component.addCharacter();
    component.addCharacter();

    expect(routerMock.navigate).toHaveBeenCalledTimes(2);
  });

  it('should navigate to level up route', () => {
    component.levelUp(5, { level: 2, class_row_id: 11 });

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/character', 5, 'level', 3],
      { replaceUrl: true, state: { level: 3, class_row_id: 11 } }
    );
  });

  it('should navigate to level up route for another character level', () => {
    component.levelUp(8, { level: 5, class_row_id: 2 });

    expect(routerMock.navigate).toHaveBeenCalledWith(
      ['/character', 8, 'level', 6],
      { replaceUrl: true, state: { level: 6, class_row_id: 2 } }
    );
  });

  it('should delete and refresh listing', () => {
    const refreshSpy = vi.spyOn(component, 'refreshData');

    component.delete(9);

    expect(dataServiceMock['deleteCharacter']).toHaveBeenCalledWith(9);
    expect(refreshSpy).toHaveBeenCalled();
  });

  it('should delete and refresh listing for another id', () => {
    const refreshSpy = vi.spyOn(component, 'refreshData');

    component.delete(3);

    expect(dataServiceMock['deleteCharacter']).toHaveBeenCalledWith(3);
    expect(refreshSpy).toHaveBeenCalled();
  });
});
