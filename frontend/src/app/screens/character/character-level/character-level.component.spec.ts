import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { CharacterLevelComponent } from './character-level.component';
import { DataService } from '../../../services/data.service';

describe('CharacterLevelComponent', () => {
  let component: CharacterLevelComponent;
  let fixture: ComponentFixture<CharacterLevelComponent>;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let dataServiceMock: Record<string, ReturnType<typeof vi.fn>>;

  beforeEach(async () => {
    routerMock = {
      navigate: vi.fn()
    };

    dataServiceMock = {
      getCharacterRecord: vi.fn(() => of({
        row_id: 1,
        class_row_id: 1,
        subclass_row_id: null,
        level: 2,
        strength: 10,
        dexterity: 10,
        constitution: 10,
        intelligence: 10,
        wisdom: 10,
        charisma: 10,
        data: JSON.stringify({
          speed: { walking: 30 },
          saves: {},
          tools: {},
          armor: [],
          weapons: [],
          skills: {},
          choices: {},
          class_opts: {},
          max_hp: 10,
          hit_dice: 10,
          resources: [],
          senses: []
        })
      })),
      getClassData: vi.fn(() => of({ data: '{}' })),
      getClassFeatures: vi.fn(() => of([])),
      getClassOptions: vi.fn(() => of([])),
      putCharacterData: vi.fn(() => of({}))
    };

    await TestBed.configureTestingModule({
      imports: [CharacterLevelComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: { params: of({ row_id: 1, level: 2 }) } },
        { provide: DataService, useValue: dataServiceMock }
      ]
    }).compileComponents();

    history.replaceState({ level: 2, choices: [] }, '');

    fixture = TestBed.createComponent(CharacterLevelComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply ASI to the selected ability', () => {
    const stats = { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 };

    component.handleASI('con', stats, 2);

    expect(stats.constitution).toBe(12);
  });

  it('should add choice controls for option-based choices', () => {
    component.addChoice({
      id: 'fightingStyle',
      number: 2,
      options: [{ id: 'archery', name: 'Archery' }]
    });

    expect(component.choiceId).toBe('fightingStyle');
    expect(component.choiceArray()?.length).toBe(2);
    expect(component.choiceOptions.length).toBe(1);
  });

  it('should add tool and expertise controls from choice object', () => {
    component.addChoice({
      number: 1,
      label: 'Tool choice',
      placeholder: 'Choose tool',
      tools: ['thievesTools'],
      exp: ['stealth'],
      level: 2
    });

    expect(component.toolArray()?.length).toBe(1);
    expect(component.expArray()?.length).toBe(1);
    expect(component.toolLabel()).toBe('Tool choice');
  });

  it('should call getFeatures on submit', () => {
    const getFeaturesSpy = vi.spyOn(component, 'getFeatures').mockImplementation(() => {});

    component.submit();

    expect(getFeaturesSpy).toHaveBeenCalled();
  });
});
