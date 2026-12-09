import { Component, signal, inject } from '@angular/core';
import { DataService } from '../../../services/data.service';
import { Subclass } from "../../../models/models";
import { Router, ActivatedRoute, RouterOutlet, NavigationEnd } from '@angular/router';
import { TableModule } from 'primeng/table';
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../services/auth.service';
import { PaginatorModule } from 'primeng/paginator';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [
    TableModule,
    DrawerModule,
    ButtonModule,
    RouterOutlet,
    PaginatorModule
  ],
  selector: 'app-homebrew-subclass-listing.component',
  styleUrl: './homebrew-subclass-listing.component.css',
  templateUrl: './homebrew-subclass-listing.component.html',
})
export class HomebrewSubclassListingComponent {

  auth = inject(AuthService);
  dataService = inject(DataService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  subclasses = signal<Subclass[]>([]);
  visible = signal<boolean>(false);

  constructor() {

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => {

        if (this.visible() && this.route.firstChild === null) this.refreshData()
        this.visible.set(this.route.firstChild !== null);
      });

  }


  ngOnInit() {

    this.refreshData();

  }

  refreshData() {
    this.dataService.getHBSubclasses().subscribe({
      next: (data: Subclass[]) => {
        this.subclasses.set(data);
      },
      error: (err) => console.error(err)
    });
  }

  editRow(row_id: number) {
    this.router.navigate([row_id], { relativeTo: this.route });
    this.toggleDrawer();
  }

  deleteRow(event: Event, row_id: number) {
    event.stopPropagation();
    this.dataService.deleteHBSublcass(row_id).subscribe(() => { this.refreshData(); });    
  }

  addRow() {
    this.router.navigate(["add"], { relativeTo: this.route });
    this.toggleDrawer();
  }

  toggleDrawer() {    
    this.visible.set(!this.visible());
  }

  handleDrawerClose() {
    this.router.navigate(["./"], { relativeTo: this.route });
  }


}
