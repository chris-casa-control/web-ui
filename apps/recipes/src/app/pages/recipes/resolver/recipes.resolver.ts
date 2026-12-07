import { ResolveFn } from '@angular/router';

export const recipesResolver: ResolveFn<boolean> = (route, state) => {
  return true;
};
