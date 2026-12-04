import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-users-groups-report',
  standalone: true,
  template: '<h1>Users vs Groups Report</h1>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersGroupsReport {}
