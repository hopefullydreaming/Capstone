import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { CharacterAddComponent } from './character-add.component';
import { DataService } from '../../../services/data.service';

describe('CharacterAddComponent', () => {
  let component: CharacterAddComponent;
  let fixture: ComponentFixture<CharacterAddComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let dataServiceMock: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };

    dataServiceMock = {
      getBackgrounds: vi.fn(() => of([])),
      getClasses: vi.fn(() => of([])),
      getAllSubclasses: vi.fn(() => of([])),
      getSpecies: vi.fn(() => of([])),
      getAllSubspecies: vi.fn(() => of([])),
      getSources: vi.fn(() => of([])),
      getSpeciesFeatures: vi.fn(() => of([])),
      getClassFeatures: vi.fn(() => of([])),
      postCharacter: vi.fn(() => of([{ insertId: 1 }])),
      putCharacterData: vi.fn(() => of({}))
    };

    await TestBed.configureTestingModule({
      imports: [CharacterAddComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: { params: of({}) } },
        { provide: DataService, useValue: dataServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterAddComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter by active source ids', () => {
    component.officialSources.set([{ row_id: 1, is_homebrew: false } as any]);
    component.homebrewSources.set([{ row_id: 2, is_homebrew: true } as any]);
    component.officialChecked.set([true]);
    component.homebrewChecked.set([false]);

    const filtered = component.filterBySource([
      { source_row_id: 1, id: 'keep' },
      { source_row_id: 2, id: 'drop' }
    ] as any);

    expect(filtered).toEqual([{ source_row_id: 1, id: 'keep' }]);
  });

  it('should update stat with ASI increase', () => {
    const stats = { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 };

    component.handleASI('dex', stats, 2);

    expect(stats.dexterity).toBe(12);
  });

  it('should toggle filters visibility', () => {
    expect(component.showFilters()).toBe(false);

    component.toggleFilters();
    expect(component.showFilters()).toBe(true);

    component.toggleFilters();
    expect(component.showFilters()).toBe(false);
  });

  it('should collapse full armor proficiencies to all', () => {
    const result = component.ensureUniqueArmor(['light', 'medium', 'heavy', 'shield', 'light']);

    expect(result).toEqual(['all', 'shield']);
  });

  it('should reduce redundant weapon proficiencies', () => {
    const result = component.ensureUniqueWeapons(['simple', 'club', 'martial', 'longsword']);

    expect(result).toEqual(['simple', 'martial']);
  });
});
