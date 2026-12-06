import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'recipes-recipe-list',
  imports: [],
  templateUrl: './recipe-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeListComponent {}
