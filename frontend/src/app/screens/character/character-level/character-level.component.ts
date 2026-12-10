import { Component, signal, inject, computed } from '@angular/core';
import { DataService } from '../../../services/data.service';
import {
  Class, ClassFeature, SpeciesFeature, CharacterRecord, SKILLS, TOOLS, ClassOption
} from "../../../models/models";
import { Router, ActivatedRoute } from '@angular/router'
import { combineLatest } from 'rxjs';
import { startWith } from 'rxjs/operators';

import { TooltipModule } from 'primeng/tooltip';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl, FormArray } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TooltipOptions } from 'primeng/api';



@Component({
  imports: [
    ReactiveFormsModule,
    InputNumberModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    TooltipModule,
  ],
  selector: 'app-character-level.component',
  styleUrl: './character-level.component.css',
  templateUrl: './character-level.component.html',
})
export class CharacterLevelComponent {

  private fb = inject(FormBuilder);

  router = inject(Router);
  route = inject(ActivatedRoute);
  dataService = inject(DataService);

  isAsiLevel = signal<boolean>(false);
  classObj = signal<any>(null);

  row_id = signal<number | null>(null);
  character = signal<CharacterRecord | null>(null);
  char: CharacterRecord = null;

  classFeatures = signal<ClassFeature[]>([])
  speciesFeatures = signal<SpeciesFeature[]>([])

  choiceOptions: any[] = [];
  choiceId: string = "";

  asiTypes = [
    { id: "plusTwo", label: "One +2" },
    { id: "twoPlusOnes", label: "Two +1s" }
  ]

  abilities = [
    { id: "str", label: "Strength" },
    { id: "dex", label: "Dexterity" },
    { id: "con", label: "Constitution" },
    { id: "int", label: "Intelligence" },
    { id: "wis", label: "Wisdom" },
    { id: "cha", label: "Charisma" },
  ]

  data: any = {};

  skillChoices: any[] = [];
  expChoices: any[] = [];
  toolChoices: any[] = [];

  speciesChoices: any[] = [];
  classOptChoices = signal<ClassOption[]>([]);

  expLevel: number;
  expLabel = signal<string>("")
  expPlaceholder = signal<string>("")
  
  toolLabel = signal<string>("")
  toolPlaceholder = signal<string>("")
  
  classOptLabel = signal<string>("")
  classOptPlaceholder = signal<string>("")
  classOptId: string = "";

  level: number;
  targetLevel: number;

  skillArray = signal<FormArray<FormControl>>(null);
  expArray = signal<FormArray<FormControl>>(null);
  toolArray = signal<FormArray<FormControl>>(null);
  choiceArray = signal<FormArray<FormControl>>(null);
  classOptArray = signal<FormArray<FormControl>>(null);

  form: FormGroup = this.fb.group({
    asiType: [null],
    asi2: [null],
    asi1a: [null],
    asi1b: [null]
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.route.params.subscribe(params => {
      const row_id = +params['row_id'];
      this.row_id.set(row_id);
    });

    this.route.params.subscribe(params => {
      const level = +params['level'];
      this.level = level
    });

    this.targetLevel = history.state.level
    this.speciesChoices = history.state.choices

    this.skillArray.set(null);
    this.expArray.set(null);
    this.choiceArray.set(null);
    this.choiceOptions = [];
    this.choiceId = "";
    this.classOptId = "";



    if (this.speciesChoices?.length > 0) {
      this.speciesChoices.forEach(c => {
        this.addChoice(c)
      })
    }



    this.dataService.getCharacterRecord(this.row_id()).subscribe({
      next: (data: CharacterRecord) => {
        this.character.set(data);
        this.char = data;
        this.data = JSON.parse(data.data);

        let features: any = {};
        let resources: any[] = [];
        let senses: any[] = [];

        this.dataService.getClassData(this.char.class_row_id).subscribe({
          next: (d: Class) => {
            this.classObj.set(JSON.parse(d.data))
            let asiLevels = this.classObj()?.asiLevels as Array<number> ?? [];

            let isAsi = asiLevels.findIndex(l => l == this.level) >= 0;
            this.isAsiLevel.set(isAsi)

          },
          error: (err) => console.error(err)
        });


        this.dataService.getClassFeatures(this.char.class_row_id, this.level, this.char.subclass_row_id).subscribe({
          next: (d: ClassFeature[]) => {
            this.classFeatures.set(d);

            for (let i in d) {
              try {
                let featureData = JSON.parse(d[i].data)

                if (!!featureData.choice) {
                  this.addChoice(featureData.choice)
                }



              }
              catch (e) {
                continue;
              }
            }



          },
          error: (err) => console.error(err)
        });


        // if first level, add skill proficiencies
        if (this.level == 1) {
          let classObj = history.state.classObj;

          let data = JSON.parse(classObj.data);


          this.skillChoices = SKILLS.filter(s => data.choice.skills.find((skill: any) => skill === s.id) !== undefined)

          let skillsArray = this.fb.array([])

          for (let i = 0; i < data.choice.number; i++) {
            skillsArray.push(new FormControl(null, [Validators.required]))
          }
          this.form.registerControl("skillArray", skillsArray)

          this.skillArray.set(skillsArray);

        }
        else {
          this.skillArray.set(null);
        }
        

      },
      error: (err) => console.error(err)
    });


  }


  handleASI(ability: string, stats: any, increase: number): any {

    switch (ability) {
      case "dex":
        return stats.dexterity += increase;
      case "wis":
        return stats.wisdom += increase;
      case "int":
        return stats.intelligence += increase;
      case "str":
        return stats.strength += increase;
      case "cha":
        return stats.charisma += increase;
      case "con":
        return stats.constitution += increase;
    }
    return stats;
  }

  addChoice(choiceObj: any) {

    if (choiceObj.options) {
      this.choiceOptions = choiceObj.options
      this.choiceId = choiceObj.id;

      let choicesArray = this.fb.array([])

      for (let i = 0; i < choiceObj.number; i++) {
        choicesArray.push(new FormControl(null, [Validators.required]))
        choicesArray.at(i).updateValueAndValidity();
      }
      this.form.registerControl("choiceArray", choicesArray)

      this.choiceArray.set(choicesArray);
    }

    if (choiceObj.class_option) {

      this.dataService.getClassOptions(choiceObj.class_option, this.level).subscribe((val: ClassOption[]) => {

        this.classOptId = choiceObj.class_option;

        let existing: Array<any> = this.data.class_opts[this.classOptId] ?? [];


        let availableOpts = val.filter(o => existing.find(e => e === o.name) === undefined)

        this.classOptChoices.set(availableOpts)

        let classOptsArray = this.fb.array([])
        this.classOptPlaceholder.set(choiceObj.placeholder);
        this.classOptLabel.set(choiceObj.label);

        for (let i = 0; i < choiceObj.number; i++) {
          classOptsArray.push(new FormControl(null, [Validators.required]))
          classOptsArray.at(i).updateValueAndValidity();
        }
        this.form.registerControl("classOptArray", classOptsArray)

        this.classOptArray.set(classOptsArray);
      })

    }


    if (choiceObj.tools) {

      this.toolChoices = TOOLS.filter(s => choiceObj.tools.find((skill: any) => skill === s.id) !== undefined);

      let toolsArray = this.fb.array([]);
      this.toolLabel.set(choiceObj.label);
      this.toolPlaceholder.set(choiceObj.placeholder);

      for (let i = 0; i < choiceObj.number; i++) {
        toolsArray.push(new FormControl(null, [Validators.required]));
      }

      this.form.registerControl("toolArray", toolsArray);

      this.toolArray.set(toolsArray);

    }
    else {
      this.toolArray.set(null);
    }

    if (choiceObj.exp) {

      this.expChoices = SKILLS.filter(s => choiceObj.exp.find((skill: any) => skill === s.id) !== undefined);

      let expsArray = this.fb.array([]);
      this.expLevel = choiceObj.level;
      this.expLabel.set(choiceObj.label);
      this.expPlaceholder.set(choiceObj.placeholder);

      for (let i = 0; i < choiceObj.number; i++) {
        expsArray.push(new FormControl(null, [Validators.required]));
      }

      this.form.registerControl("expArray", expsArray);

      this.expArray.set(expsArray);

    }
    else {
      this.expArray.set(null);
    }

  }






  getFeatures() {

    let features: any = {};
    let resources: any[] = [];
    let senses: any[] = [];

    let stats = {
      strength: this.char.strength,
      dexterity: this.char.dexterity,
      constitution: this.char.constitution,
      intelligence: this.char.intelligence,
      wisdom: this.char.wisdom,
      charisma: this.char.charisma,
    }

    for (let i in this.classFeatures()) {
      try {
        let featureData = JSON.parse(this.classFeatures()[i].data)
        if (!!featureData.resource) {
          resources.push(featureData.resource)
        }
        if (!!featureData.sense) {
          senses.push(featureData.sense);
        }
      }
      catch (e) {
        continue;
      }
    }

    let skills = this.data.skills

    if (this.skillArray() != null) {
      let values = this.skillArray().getRawValue();
      for (let s in values) skills[values[s].id] = 1;

    }

    let tools = this.data.tools

    if (this.toolArray() != null) {
      let values = this.toolArray().getRawValue();
      for (let s in values) tools[values[s].id] = 1;

    }


    if (this.isAsiLevel()) {
      let values = this.form.getRawValue();
      switch (values.asiType) {
        case "plusTwo": {
          this.handleASI(values.asi2, stats, 2);
          break;
        }
        case "twoPlusOnes": {
          this.handleASI(values.asi1a, stats, 1);
          this.handleASI(values.asi1b, stats, 1);
          break;
        }
      }
    }


    if (this.expArray() != null) {
      let values = this.expArray().getRawValue();
      for (let s in values) skills[values[s].id] = this.expLevel;
    }


    let choices = this.data.choices ?? {}

    if (this.choiceArray() != null) {
      let values = this.choiceArray().getRawValue();
      for (let s in values) choices[this.choiceId] = values[s];

    }

    let class_opts = this.data.class_opts ?? {}
    let opt = class_opts[this.classOptId] ?? [];

    if (this.classOptArray() != null) {
      let values = this.classOptArray().getRawValue();
      for (let s in values) opt.push(values[s]);
      class_opts[this.classOptId] = opt
    }

    let conMod = Math.floor((stats.constitution - 10) / 2);
    let maxHp;

    if (this.level > 1) {
      maxHp = this.data.max_hp + ((this.data.hit_dice / 2) + 1) + conMod
    }
    else {
      maxHp = this.data.hit_dice + conMod
    }
    let payload;

      payload = {
        row_id: this.row_id(),
        stats: stats,
        level: this.targetLevel,
        data: JSON.stringify({
          ...features,
          speed: this.data.speed,
          saves: this.data.saves,
          tools: tools,
          armor: this.data.armor,
          weapons: this.data.weapons,
          skills: skills,
          choices: choices,
          class_opts: class_opts,
          max_hp: maxHp,
          hit_dice: this.data.hit_dice,
          resources: [...this.data.resources, ...resources],
          senses: [...this.data.senses, ...senses],
        })
      }

    this.dataService.putCharacterData(payload, this.row_id()).subscribe(() => {
      if (this.targetLevel > this.level) {
        this.router.navigate(['/character', this.row_id(), 'level', this.level + 1], { replaceUrl: true, state: { level: this.targetLevel } });
        this.loadData();
      }
      else {
        this.router.navigate(['/character', this.row_id()], { replaceUrl: true })
      }
    })


  }

  submit() {

    this.getFeatures();

  }


}

/*
 payload = {
   row_id: this.row_id(),
   stats: stats,
   level: this.targetLevel,
   data: JSON.stringify({
     ...features,
     speed: this.data.speed,
     saves: this.data.saves,
     tools: tools,
     armor: this.data.armor,
     weapons: this.data.weapons,
     skills: skills,
     choices: choices,
     class_opts: class_opts,
     max_hp: maxHp,
     hit_dice: this.data.hit_dice,
     resources: [...this.data.resources, ...resources],
     senses: [...this.data.senses, ...senses],
   })
 }
*/