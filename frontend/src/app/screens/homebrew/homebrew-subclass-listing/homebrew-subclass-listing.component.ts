import { Component, signal, inject } from '@angular/core';
import { DataService } from '../../../services/data.service';
import { Subclass } from "../../../models/models";
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';

@Component({
  imports: [
    TableModule,
  ],
  selector: 'app-homebrew-subclass-listing.component',
  styleUrl: './homebrew-subclass-listing.component.css',
  templateUrl: './homebrew-subclass-listing.component.html',
})
export class HomebrewSubclassListingComponent {

  dataService = inject(DataService);
  router = inject(Router);

  subclasses = signal<Subclass[]>([]);


  ngOnInit() {
    this.refreshData();
  }

  refreshData() {
    this.dataService.getHBSubclasses().subscribe({
      next: (data: Subclass[]) => {
        this.subclasses.set(data);
        console.log(data)
      },
      error: (err) => console.error(err)
    });
  }

  // clickCharacter(row_id: number) {
  //   this.router.navigate(['/character', row_id]);
  // }

  // addCharacter() {
  //   this.router.navigate(['/character/new']);
  // }

  // delete(row_id: number) {
  //   this.dataService.deleteCharacter(row_id).subscribe(() => {
  //     this.refreshData();
  //   });
  // }

  // levelUp(row_id: number, char: any) {
  //   this.router.navigate(['/character', row_id, 'level', char.level + 1], { replaceUrl: true, state: { level: char.level + 1, class_row_id: char.class_row_id } });
  // }

}
