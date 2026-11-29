import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeService } from '../../recipes/recipe.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private readonly recipeService = inject(RecipeService);

  readonly latestRecipes = this.recipeService.getLatestRecipes();
  readonly popularRecipes = this.recipeService.getPopularRecipes();
  readonly pantryRecipes = this.recipeService.getPantryRecipes();
}
