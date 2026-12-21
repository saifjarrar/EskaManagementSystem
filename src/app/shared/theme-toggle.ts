import { ChangeDetectionStrategy, Component, DOCUMENT, inject, signal } from '@angular/core';

@Component({
  selector: 'app-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="icon-button"
      (click)="toggle()"
      [attr.aria-label]="dark() ? 'Use light mode' : 'Use dark mode'"
      [title]="dark() ? 'Use light mode' : 'Use dark mode'"
    >
      <svg class="icon" aria-hidden="true">
        <use [attr.href]="dark() ? 'icons.svg#sun' : 'icons.svg#moon'" />
      </svg>
    </button>
  `,
})
export class ThemeToggle {
  private readonly root = inject(DOCUMENT).documentElement;
  readonly dark = signal(localStorage.getItem('eska.theme') === 'dark');

  constructor() {
    this.root.classList.toggle('dark', this.dark());
  }

  toggle(): void {
    this.dark.update((value) => !value);
    this.root.classList.toggle('dark', this.dark());
    localStorage.setItem('eska.theme', this.dark() ? 'dark' : 'light');
  }
}
