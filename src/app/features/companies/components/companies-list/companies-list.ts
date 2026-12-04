import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-companies-list',
  standalone: true,
  template: '<h1>Companies</h1>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompaniesList {}
