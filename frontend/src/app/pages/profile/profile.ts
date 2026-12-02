import { Component, computed, inject } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { DIETARY_PREFERENCES, UserService } from '../../user.service';
import { RecipeService } from '../../recipes/recipe.service';
import { MEAL_TYPES, labelOf } from '../../recipes/recipe-details.model';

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
  // initials are if a user does not have a picture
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

  readonly myRecipes = computed(() => {
    const username = this.user()?.username;
    return this.recipeService
      .myRecipes()
      .filter(recipe => recipe.authorUsername === username)
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
  });

  readonly addedRecipesCount = computed(() => this.myRecipes().length);
  mealLabel(value: string): string {
    return labelOf(MEAL_TYPES, value);
  }


  readonly savedRecipesCount = 0;

  logout(): void {
    this.userService.logout();
    this.router.navigateByUrl('/login');
  }
}