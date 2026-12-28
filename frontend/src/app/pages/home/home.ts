import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../../recipes/recipe.model';
import { RecipeService } from '../../recipes/recipe.service';
import { UserService } from '../../user.service';

const CARDS_PER_SLIDE = 3;

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgTemplateOutlet],
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private readonly recipeService = inject(RecipeService);
  private readonly userService = inject(UserService);

  readonly popularRecipes = signal<Recipe[]>([]);
  readonly popularLoading = signal(true);
  readonly popularError = signal(false);
  readonly latestRecipes = signal<Recipe[]>([]);
  readonly pantrySamples = computed(() => this.latestRecipes().slice(-CARDS_PER_SLIDE));
  readonly loading = signal(true);      // true dok cekamo odgovor
  readonly errorMessage = signal('');

  readonly slides = computed(() => {
    const recipes = this.latestRecipes();
    const slides: Recipe[][] = [];
    for (let i = 0; i < recipes.length; i += CARDS_PER_SLIDE) {
      slides.push(recipes.slice(i, i + CARDS_PER_SLIDE));
    }
    return slides;
  });

  constructor() {
    this.loadRecipes();
    this.loadPopularRecipes();
  }

  loadPopularRecipes(): void {
    this.popularLoading.set(true);
    this.popularError.set(false);
    this.recipeService.fetchPopularRecipes().subscribe({
      next: recipes => {
        this.popularRecipes.set(recipes);
        this.popularLoading.set(false);
      },
      error: () => {
        this.popularError.set(true);
        this.popularLoading.set(false);
      },
    });
  }

  loadRecipes(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.recipeService.fetchLatestRecipes().subscribe({
      next: recipes => {
        this.latestRecipes.set(recipes);
        this.loading.set(false);
      },
      error: err => {
        this.errorMessage.set(
          this.userService.getErrorMessage(err, 'Recipes could not be loaded.'),
        );
        this.loading.set(false);
      },
    });
  }
}