import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'recipes' },
  {
    path: 'about',
    loadComponent: () =>
      import('./pages/about/about.component').then((m) => m.AboutComponent),
    title: $localize`:@@title.about:About CCC Recipes`,
  },
  {
    path: 'recipes',
    children: [
      {
        // Recipe list. Adding a recipe and showing its details are dialogs
        // opened from this page, so they need no routes of their own.
        path: '',
        loadComponent: () =>
          import('./pages/recipes/recipes.component').then(
            (m) => m.RecipesComponent,
          ),
        title: $localize`:@@title.recipes:CCC Recipes`,
      },
      {
        path: ':recipeId/cooking',
        pathMatch: 'full',
        redirectTo: ':recipeId/cooking/0',
      },
      {
        path: ':recipeId/cooking/:stepIndex',
        loadComponent: () =>
          import('./pages/recipes/ui/cooking/recipes-cooking.component').then(
            (m) => m.RecipesCookingComponent,
          ),
        title: $localize`:@@title.cooking:Cooking together :)`,
      },
    ],
  },
  {
    path: 'supplies',
    loadComponent: () =>
      import('./pages/supplies/supplies.component').then(
        (m) => m.SuppliesComponent,
      ),
    title: $localize`:@@title.supplies:CCC Supplies`,
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./pages/settings/settings.component').then(
        (m) => m.SettingsComponent,
      ),
    title: $localize`:@@title.settings:CCC Settings`,
  },
  { path: '**', redirectTo: 'recipes' },
];
