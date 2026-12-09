import { Component, signal, inject } from '@angular/core';
import { DataService } from '../../../../services/data.service';
import { Class, Subclass, ClassFeature } from "../../../../models/models";
import { Router, ActivatedRoute } from '@angular/router'


import { TooltipModule } from 'primeng/tooltip';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray, FormControl } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TooltipOptions } from 'primeng/api';

import { AccordionModule } from 'primeng/accordion';



@Component({
  imports: [
    ReactiveFormsModule,
    InputNumberModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    TooltipModule,
    CheckboxModule,
    TextareaModule,
    AccordionModule,
  ],
  selector: 'app-subclass-edit.component',
  styleUrl: './subclass-edit.component.css',
  templateUrl: './subclass-edit.component.html',
})
export class SubclassEditComponent {

  private fb = inject(FormBuilder);

  dataService = inject(DataService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  showFeatures = signal<boolean>(false);

  row_id = signal<number>(null);
  msg = signal<string>("");
  subclass = signal<Subclass>(null);

  classes = signal<Class[]>([]);
  class = signal<Class>(null);
  classFeatures = signal<ClassFeature[]>([]);
  classFeatureArray = signal<FormArray>(null);

  form: FormGroup = this.fb.group({
    class_row_id: [null, Validators.required],
    name: ["", Validators.required],
    description: ["", [Validators.required, Validators.maxLength(500)]],
  });

  featureForm: FormGroup;

  ngOnInit() {
    this.route.params.subscribe(params => {
      const row_id = +params['row_id'];
      this.row_id.set(row_id);
    });


    this.dataService.getClasses().subscribe({
      next: (data: Class[]) => {
        this.classes.set(data);
      },
      error: (err) => console.error(err)
    });


    if (this.row_id()) {
      this.dataService.getOneHBSubclasses(this.row_id()).subscribe((val: Subclass) => {
        this.subclass.set(val);
        this.form.patchValue({
          class_row_id: val.class_row_id,
          name: val.name,
          description: val.description
        })
        this.form.get("class_row_id").disable();

        this.dataService.getHBClassFeatures(val.class_row_id, this.row_id()).subscribe((feat: ClassFeature[]) => {
          this.classFeatures.set(feat);
          this.featureForm = this.fb.group({ features: this.fb.array(feat.map(f => this.createFeatureGroup(f))) });

          this.classFeatureArray.set(this.featureForm.get("features") as FormArray)
        })


      })
    }
  }

  createFeatureGroup(feature: ClassFeature): FormGroup {

    let group = this.fb.group({
      row_id: [feature.row_id ?? 1],
      level: [feature.level ?? 1, [Validators.required, Validators.max(20), Validators.min(1)]],
      name: [feature.name ?? "", Validators.required],
      description: [feature.description ?? "", [Validators.required, Validators.maxLength(8000)]],
    });

    group.get("level").disable();

    return group;
  }

  toggleShowFeatures() {
    this.showFeatures.set(!this.showFeatures())
  }


  submit() {
    if (!this.form.valid) {
      this.msg.set("FORM INVAID")
      return;
    }
    let rawValue = this.form.getRawValue();

    if (this.row_id()) {
      let payload = {
        row_id: this.row_id(),
        name: rawValue.name,
        description: rawValue.description
      }

      this.dataService.putHBSubclass(payload, this.row_id()).subscribe(() => {
        this.router.navigate([".."], { relativeTo: this.route })
      })
    }
    else {
      let payload = {
        class_row_id: rawValue.class_row_id,
        name: rawValue.name,
        description: rawValue.description
      }

      this.dataService.postHBSubclass(payload).subscribe(() => {
        this.router.navigate([".."], { relativeTo: this.route })
      })
    }

  }


  submitFeatures() {
    if (!this.featureForm.valid) {
      this.msg.set("FORM INVAID")
      return;
    }
    if (!this.featureForm.dirty) {
      this.router.navigate([".."], { relativeTo: this.route })
    }

    this.classFeatureArray().controls.forEach((f) => {
      if(f.dirty){
        let value = f.getRawValue();
        let payload = {
          row_id: value.row_id,
          name: value.name,
          description: value.description
        }

        this.dataService.putHBClassFeature(payload, value.row_id).subscribe(() => {
          this.router.navigate([".."], { relativeTo: this.route })
        })
      }

    })

  }

  cancel() {
    this.router.navigate([".."], { relativeTo: this.route })
  }

}
