import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'recipes-recipe-details',
  imports: [],
  templateUrl: './recipe-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipeDetailsComponent {}
