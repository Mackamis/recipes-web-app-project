import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from './user.service';
import { RecipeService } from './recipes/recipe.service';

export const recipeOwnerGuard: CanActivateFn = route => {
    const userService = inject(UserService);
    const recipeService = inject(RecipeService);
    const router = inject(Router);

    const user = userService.currentUser();
    if (!user) {
        return router.createUrlTree(['/login']);
    }

    // id recepta iz adrese /recipes/:id/edit
    const id = route.paramMap.get('id') ?? '';
    return recipeService.isOwnedBy(id, user.username) ? true : router.createUrlTree(['/']);
};