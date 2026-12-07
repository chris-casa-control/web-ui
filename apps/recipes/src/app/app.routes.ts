import { Route } from '@angular/router';
import { SuppliesComponent } from './pages/supplies/supplies.component';
import { SettingsComponent } from './pages/settings/settings.component';
import { AboutComponent } from './pages/about/about.component';
import { RecipesComponent } from './pages/recipes/recipes.component';
import { RecipesStepsComponent } from './pages/recipes/ui/steps/recipes-steps.component';

export const appRoutes: Route[] = [
  {
    path: 'about',
    component: AboutComponent,
    title: 'About CCC Recipes',
  },
  {
    path: 'recipes',
    component: RecipesComponent,
    title: 'CCC Recipes',
    children: [
      {
        path: ':recipe-id/steps/:step-index',
        component: RecipesStepsComponent,
        title: 'Cooking together :)',
      },
    ],
  },
  {
    path: 'supplies',
    component: SuppliesComponent,
  },
  {
    path: 'settings',
    component: SettingsComponent,
  },
  { path: '', redirectTo: '/about', pathMatch: 'full' },
];
