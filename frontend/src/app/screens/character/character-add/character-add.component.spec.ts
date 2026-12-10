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

  it('should load base data on init', () => {
    component.ngOnInit();

    expect(dataServiceMock['getBackgrounds']).toHaveBeenCalled();
    expect(dataServiceMock['getClasses']).toHaveBeenCalled();
    expect(dataServiceMock['getAllSubclasses']).toHaveBeenCalled();
    expect(dataServiceMock['getSpecies']).toHaveBeenCalled();
    expect(dataServiceMock['getAllSubspecies']).toHaveBeenCalled();
    expect(dataServiceMock['getSources']).toHaveBeenCalled();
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

  it('should filter out all items when no source ids are active', () => {
    component.officialSources.set([{ row_id: 1, is_homebrew: false } as any]);
    component.homebrewSources.set([{ row_id: 2, is_homebrew: true } as any]);
    component.officialChecked.set([false]);
    component.homebrewChecked.set([false]);

    const filtered = component.filterBySource([
      { source_row_id: 1, id: 'a' },
      { source_row_id: 2, id: 'b' }
    ] as any);

    expect(filtered).toEqual([]);
  });

  it('should update stat with ASI increase', () => {
    const stats = { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 };

    component.handleASI('dex', stats, 2);

    expect(stats.dexterity).toBe(12);
  });

  it('should update strength with ASI increase', () => {
    const stats = { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 };

    component.handleASI('str', stats, 1);

    expect(stats.strength).toBe(11);
  });

  it('should toggle filters visibility', () => {
    expect(component.showFilters()).toBe(false);

    component.toggleFilters();
    expect(component.showFilters()).toBe(true);

    component.toggleFilters();
    expect(component.showFilters()).toBe(false);
  });

  it('should toggle filters from true to false in a separate call path', () => {
    component.showFilters.set(true);

    component.toggleFilters();

    expect(component.showFilters()).toBe(false);
  });

  it('should ensure unique primitive values', () => {
    const result = component.ensureUnique(['a', 'b', 'a', 'c']);

    expect(result).toEqual(['a', 'b', 'c']);
  });

  it('should keep existing order when values are already unique', () => {
    const result = component.ensureUnique(['x', 'y']);

    expect(result).toEqual(['x', 'y']);
  });

  it('should collapse full armor proficiencies to all', () => {
    const result = component.ensureUniqueArmor(['light', 'medium', 'heavy', 'shield', 'light']);

    expect(result).toEqual(['all', 'shield']);
  });

  it('should keep partial armor proficiencies as-is', () => {
    const result = component.ensureUniqueArmor(['light', 'shield', 'light']);

    expect(result).toEqual(['light', 'shield']);
  });

  it('should reduce redundant weapon proficiencies', () => {
    const result = component.ensureUniqueWeapons(['simple', 'club', 'martial', 'longsword']);

    expect(result).toEqual(['simple', 'martial']);
  });

  it('should keep specific weapons when generic groups are absent', () => {
    const result = component.ensureUniqueWeapons(['club', 'longsword', 'club']);

    expect(result).toEqual(['club', 'longsword']);
  });

  it('should build payload and request feature generation on submit', () => {
    const getFeaturesSpy = vi.spyOn(component, 'getFeatures').mockImplementation(() => {});
    component.form.patchValue({
      name: 'New Hero',
      background_row_id: 1,
      class_row_id: 2,
      subclass_row_id: null,
      species_row_id: 3,
      subspecies_row_id: null,
      level: 1,
      strength: 10,
      dexterity: 12,
      constitution: 11,
      intelligence: 13,
      wisdom: 9,
      charisma: 8
    });

    component.submit();

    expect(dataServiceMock['postCharacter']).toHaveBeenCalled();
    expect(getFeaturesSpy).toHaveBeenCalled();
  });

  it('should collect features and persist character data', () => {
    component.row_id.set(1);
    component.backgrounds.set([{ row_id: 1, data: JSON.stringify({ skills: {}, tools: {} }) } as any]);
    component.classes.set([{ row_id: 2, hit_dice: 10, data: JSON.stringify({ saves: {}, tools: {}, weapons: [], armor: [] }) } as any]);
    dataServiceMock['getSpeciesFeatures'].mockReturnValueOnce(of([]));

    component.getFeatures(2, 1, 3, { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 }, 1);

    expect(dataServiceMock['putCharacterData']).toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should process ASI feature data during feature collection', () => {
    component.row_id.set(1);
    component.backgrounds.set([{ row_id: 1, data: JSON.stringify({ skills: {}, tools: {} }) } as any]);
    component.classes.set([{ row_id: 2, hit_dice: 10, data: JSON.stringify({ saves: {}, tools: {}, weapons: [], armor: [] }) } as any]);
    dataServiceMock['getSpeciesFeatures'].mockReturnValueOnce(of([{ data: JSON.stringify({ asi: { dex: 2 } }) }]));
    const asiSpy = vi.spyOn(component, 'handleASI');

    component.getFeatures(2, 1, 3, { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 }, 1);

    expect(asiSpy).toHaveBeenCalledWith('dex', expect.any(Object), 2);
  });
});
