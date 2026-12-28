import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { DIETARY_PREFERENCES, UserService } from '../../user.service';
import { RecipeService } from '../../recipes/recipe.service';
import { ApiRecipe, MEAL_TYPES, labelOf } from '../../recipes/recipe-details.model';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, RouterLink, NgTemplateOutlet],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private userService = inject(UserService);
  private router = inject(Router);
  private recipeService = inject(RecipeService);
  readonly user = this.userService.currentUser;

  // inicijali se prikazuju ako korisnik nema profilnu sliku
  readonly initials = computed(() => {
    const user = this.user();
    if (!user) return '?';
    const name = user.fullName?.trim();
    if (!name) return user.username.charAt(0).toUpperCase();
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  });

  readonly dietaryLabel = computed(() => {
    const value = this.user()?.dietaryPreference;
    return DIETARY_PREFERENCES.find(option => option.value === value)?.label ?? 'No restrictions';
  });

  // recepti sa bekenda (GET /api/recipes/mine), vec sortirani od najnovijeg
  readonly myRecipes = signal<ApiRecipe[]>([]);
  readonly recipesLoading = signal(true);   // true dok cekamo odgovor bekenda
  readonly recipesError = signal('');

  readonly addedRecipesCount = computed(() => this.myRecipes().length);

  readonly publishedRecipesCount = computed(
    () => this.myRecipes().filter(recipe => recipe.status === 'PUBLISHED').length,
  );

  readonly savedRecipesCount = 0;           // omiljeni recepti jos nisu implementirani

    constructor() {
    this.userService.refreshCurrentUser().subscribe({
      error: err => console.warn('Profile could not be refreshed from the server.', err),
    });
    this.loadRecipes();
  }

  loadRecipes(): void {
    this.recipesLoading.set(true);
    this.recipesError.set('');

    this.recipeService.fetchMyRecipes().subscribe({
      next: recipes => {
        this.myRecipes.set(recipes);
        this.recipesLoading.set(false);
      },
      error: err => {
        this.recipesError.set(
          this.userService.getErrorMessage(err, 'Your recipes could not be loaded.'),
        );
        this.recipesLoading.set(false);
      },
    });
  }

  mealLabel(value: string): string {
    return labelOf(MEAL_TYPES, value);
  }

  logout(): void {
    this.userService.logout();
    this.router.navigateByUrl('/login');
  }
}