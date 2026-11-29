import { Injectable } from '@angular/core';
import { Recipe } from './recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly recipes: Recipe[] = [
    {
      id: 'roasted-tomato-orzo',
      name: 'Roasted tomato orzo',
      description: 'A cozy one-pan dinner with herbs and a little parmesan.',
      time: 30,
      category: 'Dinner',
      imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-11-24',
      grade: 4.5,
    },
    {
      id: 'lemon-herb-chickpeas',
      name: 'Lemon herb chickpeas',
      description: 'Bright, comforting, and ready for a generous squeeze of lemon.',
      time: 20,
      category: 'Vegetarian',
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-11-21',
      grade: 4.6,
    },
    {
      id: 'golden-apple-crumble',
      name: 'Golden apple crumble',
      description: 'Warm cinnamon apples under a crisp, buttery topping.',
      time: 45,
      category: 'Dessert',
      imageUrl: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-11-18',
      grade: 4.4,
    },
    {
      id: 'creamy-tuscan-beans',
      name: 'Creamy Tuscan beans',
      description: 'Silky white beans with greens, garlic, and crusty bread.',
      time: 25,
      category: 'Vegetarian',
      imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-09-10',
      grade: 4.9,
    },
    {
      id: 'sunday-tomato-pasta',
      name: 'Sunday tomato pasta',
      description: 'A rich, slow-simmered sauce that tastes like home.',
      time: 40,
      category: 'Dinner',
      imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-08-12',
      grade: 4.8,
    },
    {
      id: 'blueberry-pancakes',
      name: 'Fluffy blueberry pancakes',
      description: 'Soft, golden pancakes with berries in every bite.',
      time: 20,
      category: 'Breakfast',
      imageUrl: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-07-26',
      grade: 4.7,
    },
    {
      id: 'crispy-chickpea-bowls',
      name: 'Crispy chickpea bowls',
      description: 'Chickpeas, grains, and a quick dressing make an easy lunch.',
      time: 25,
      category: 'Lunch',
      imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-06-05',
      grade: 4.3,
    },
    {
      id: 'fridge-raid-fried-rice',
      name: 'Fridge-raid fried rice',
      description: 'A flexible weeknight favorite for leftover vegetables.',
      time: 15,
      category: 'Quick & easy',
      imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-05-30',
      grade: 4.2,
    },
    {
      id: 'simple-lentil-soup',
      name: 'Simple lentil soup',
      description: 'A hearty pantry staple with warming spices.',
      time: 35,
      category: 'Soup',
      imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80',
      releaseDate: '2026-05-21',
      grade: 4.1,
    },
  ];

  private readonly pantryRecipeIds = new Set([
    'crispy-chickpea-bowls',
    'fridge-raid-fried-rice',
    'simple-lentil-soup',
  ]);

  getLatestRecipes(limit = 3): readonly Recipe[] {
    return [...this.recipes]
      .sort((left, right) => Date.parse(right.releaseDate) - Date.parse(left.releaseDate))
      .slice(0, limit);
  }

  getPopularRecipes(limit = 3): readonly Recipe[] {
    return [...this.recipes]
      .sort((left, right) => right.grade - left.grade)
      .slice(0, limit);
  }

  getPantryRecipes(): readonly Recipe[] {
    return this.recipes.filter(recipe => this.pantryRecipeIds.has(recipe.id));
  }
}
