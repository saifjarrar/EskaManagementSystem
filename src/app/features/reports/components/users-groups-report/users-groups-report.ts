import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-users-groups-report',
  standalone: true,
  templateUrl: './users-groups-report.html',
  styleUrl: './users-groups-report.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersGroupsReportComponent {}