import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [
    RouterOutlet
  ],
  selector: 'app-homebrew-dashboard.component',
  styleUrl: './homebrew-dashboard.component.css',
  templateUrl: './homebrew-dashboard.component.html',
})
export class HomebrewDashboardComponent {

  router = inject(Router);
  route = inject(ActivatedRoute);
  auth = inject(AuthService);

  toClasses() {
    this.router.navigate(['classes'], {relativeTo: this.route});
  }

  toSubclasses() {
    this.router.navigate(['subclasses'], {relativeTo: this.route});
  }

  toSpecies() {
    this.router.navigate(['species'], {relativeTo: this.route});
  }

  toSubspecies() {
    this.router.navigate(['subspecies'], {relativeTo: this.route});
  }

}
