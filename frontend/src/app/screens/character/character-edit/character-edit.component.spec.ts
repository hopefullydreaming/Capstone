import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { CharacterEditComponent } from './character-edit.component';
import { DataService } from '../../../services/data.service';
import { GeneratePdfService } from '../../../services/generate-pdf.service';

describe('CharacterEditComponent', () => {
  let component: CharacterEditComponent;
  let fixture: ComponentFixture<CharacterEditComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let dataServiceMock: {
    getCharacterRecord: ReturnType<typeof vi.fn>;
    putCharacterName: ReturnType<typeof vi.fn>;
    deleteCharacter: ReturnType<typeof vi.fn>;
  };
  let pdfServiceMock: { generateAccessibleBooklet: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };

    dataServiceMock = {
      getCharacterRecord: vi.fn(() => of({
        row_id: 1,
        class_row_id: 1,
        subclass_row_id: null,
        level: 1,
        name: 'Test Character',
        strength: 10,
        dexterity: 10,
        constitution: 10,
        intelligence: 10,
        wisdom: 10,
        charisma: 10,
        class_name: 'Fighter',
        background_feature: '',
        background_feature_name: '',
        class_features: [],
        species_features: [],
        data: JSON.stringify({
          resources: [],
          tools: {},
          armor: [],
          weapons: [],
          senses: [],
          max_hp: 10,
          hit_dice: 10,
          class_opts: {},
          skills: {},
          saves: {},
          choices: {}
        })
      })),
      putCharacterName: vi.fn(() => of({})),
      deleteCharacter: vi.fn(() => of({}))
    };

    pdfServiceMock = {
      generateAccessibleBooklet: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [CharacterEditComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: { params: of({ row_id: 1 }) } },
        { provide: DataService, useValue: dataServiceMock },
        { provide: GeneratePdfService, useValue: pdfServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterEditComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should format modifiers with sign', () => {
    expect(component.formatModifier(3)).toBe('+3');
    expect(component.formatModifier(-1)).toBe('-1');
  });

  it('should return score for requested ability', () => {
    component.character.set({
      strength: 8,
      dexterity: 14,
      constitution: 12,
      intelligence: 10,
      wisdom: 16,
      charisma: 18
    } as any);

    expect(component.getScore('wisdom')).toBe(16);
    expect(component.getScore('strength')).toBe(8);
  });

  it('should compute ability modifiers by skill alias', () => {
    component.character.set({
      strength: 8,
      dexterity: 14,
      constitution: 12,
      intelligence: 10,
      wisdom: 16,
      charisma: 18
    } as any);

    expect(component.getModifier('acrobatics')).toBe(2);
    expect(component.getModifier('athletics')).toBe(-1);
    expect(component.getModifier('persuasion')).toBe(4);
  });

  it('should return proficiency display markers', () => {
    component.data = {
      skills: {
        stealth: 2,
        arcana: 1,
        survival: 0.5
      },
      saves: {}
    };

    expect(component.getProfDisplay('stealth')).toBe('⬤');
    expect(component.getProfDisplay('arcana')).toBe('◉');
    expect(component.getProfDisplay('survival')).toBe('◐');
    expect(component.getProfDisplay('history')).toBe('◎');
  });

  it('should toggle dialog visibility', () => {
    expect(component.visible).toBe(false);

    component.toggleDialogVisable();
    expect(component.visible).toBe(true);

    component.toggleDialogVisable();
    expect(component.visible).toBe(false);
  });

  it('should block submit when form is invalid', () => {
    component.form.get('name')?.setValue('');

    component.submit();

    expect(component.error()).toBe('Cannot leave name blank');
    expect(dataServiceMock['putCharacterName']).not.toHaveBeenCalled();
  });
});
