import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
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

    // probni recepti ne postoje u bazi, pa ne mogu ni da se menjaju
    if (!recipeService.isBackendId(id)) {
        return router.createUrlTree(['/']);
    }

    return recipeService.fetchApiRecipe(id).pipe(
        map(recipe =>
            // autor ide na formu, a svi ostali na obican prikaz recepta
            recipe.authorUsername === user.username ? true : router.createUrlTree(['/recipes', id]),
        ),
        // recept ne postoji ili bekend nije dostupan
        catchError(() => of(router.createUrlTree(['/profile']))),
    );
};