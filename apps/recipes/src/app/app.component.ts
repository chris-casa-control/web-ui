import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatCard, MatCardContent } from '@angular/material/card';

interface Page {
  readonly name: string;
  readonly href: string;
}

@Component({
  imports: [MatIcon, RouterOutlet, RouterLink, MatCard, MatCardContent],
  selector: 'recipes-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col size-full' },
})
export class AppComponent {
  protected readonly pages: Page[] = [
    { name: $localize`:@@nav.about:About`, href: 'about' },
    { name: $localize`:@@nav.recipes:Recipes`, href: 'recipes' },
    { name: $localize`:@@nav.supplies:Supplies`, href: 'supplies' },
  ];
}
