import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-groups-list',
  standalone: true,
  templateUrl: './groups-list.html',
  styleUrl: './groups-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupsListComponent {}