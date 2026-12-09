import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';


@Component({
  imports: [],
  selector: 'app-profile',
  styleUrl: './profile.component.css',
  templateUrl: './profile.component.html',
})
export class ProfileComponent {

  router = inject(Router);
  auth = inject(AuthService);

  toCharacters() {
    this.router.navigate(['/characters']);
  }

  changePassword() {
    this.router.navigate(['/reset-password'])
  }

  homebrewApply() {
    this.router.navigate(['/homebrew-apply'])
  }

  homebrewNav() {
    this.router.navigate(['/homebrew/subclasses'])
  }

}
