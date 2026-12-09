import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-companies-list',
  standalone: true,
  templateUrl: './companies-list.html',
  styleUrl: './companies-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompaniesListComponent {}