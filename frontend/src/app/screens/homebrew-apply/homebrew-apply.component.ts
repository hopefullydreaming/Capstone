import { Component, signal, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router'

import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';

import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray, FormControl } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule, TextareaModule, ButtonModule],
  selector: 'app-homebrew-apply.component',
  styleUrl: './homebrew-apply.component.css',
  templateUrl: './homebrew-apply.component.html',
})
export class HomebrewApplyComponent {

  private fb = inject(FormBuilder);

  authService = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  showForm = signal<boolean>(true);

  msg = signal<string>("")

  form: FormGroup = this.fb.group({
    arguments: ["", [Validators.required, Validators.maxLength(500)]],
  });

  submit() {
    let raw = this.form.getRawValue();

    this.authService.homebrewApply(raw).subscribe((val) => {
      console.log(val)
      this.msg.set(val.message)
      this.showForm.set(false);
    })
  }

}
