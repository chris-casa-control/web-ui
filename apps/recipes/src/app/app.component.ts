import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Page } from './app.model';

@Component({
  imports: [MatIcon, RouterOutlet, RouterLink],
  selector: 'recipes-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'w-full h-full flex flex-col',
  },
})
export class AppComponent {
  protected readonly pages: Page[] = [
    { name: 'About', href: 'about' },
    { name: 'Recipes', href: 'recipes' },
    { name: 'Supplies', href: 'supplies' },
  ];
}
