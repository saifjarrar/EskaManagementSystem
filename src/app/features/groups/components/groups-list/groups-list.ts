import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-groups-list',
  standalone: true,
  template: '<h1>Groups</h1>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupsList {}
