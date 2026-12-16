import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Recipe } from './recipe.model';
import {
  ALLERGENS,
  ApiRecipe,
  CreateRecipeRequest,
  DIET_TYPES,
  DISH_TYPES,
  INGREDIENT_OPTIONS,
  MEAL_TYPES,
  NewRecipe,
  RecipeDetails,
  SavedRecipe,
  labelOf,
} from './recipe-details.model';

const RECIPES_KEY = 'recipes';
const RECIPE_DETAILS_KEY = 'recipeDetails';
const ADDED_RECIPES_KEY = 'addedRecipes';
const API_URL = 'http://localhost:8080';  // adresa Spring Boot bekenda

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private http = inject(HttpClient);
  private readonly initialRecipes: Recipe[] = [
    {
      id: 'chicken-strips',
      name: 'Chicken strips',
      description: 'Golden, crunchy chicken with a tender middle. An easy homemade favorite for any day.',
      time: 45,
      category: 'Mains',
      imageUrl: 'https://unsplash.com/photos/NbXjZomyNEM/download?w=800',
      releaseDate: '2026-12-16',
      grade: 4.7,
    },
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

  private readonly mockRecipeDetails: RecipeDetails = {
    id: 'chicken-strips',
    name: 'Chicken strips',
    description: 'Golden, crunchy chicken with a tender middle. An easy homemade favorite for any day.',
    author: 'Pera Peric',
    mealType: 'Mains',
    dishType: 'Meat dish',
    dietType: 'Non-fasting',
    allergens: ['Gluten', 'Eggs'],
    servings: 2,
    time: 45,
    imageUrl: 'https://unsplash.com/photos/NbXjZomyNEM/download?w=800',
    ingredients: [
      { amount: 400, unit: 'g', name: 'chicken breast, cut into strips' },
      { amount: 60, unit: 'g', name: 'plain flour' },
      { amount: 2, unit: '', name: 'eggs, beaten' },
      { amount: 100, unit: 'g', name: 'panko breadcrumbs' },
      { amount: 1, unit: 'tsp', name: 'smoked paprika' },
      { amount: 0.5, unit: 'tsp', name: 'salt' },
      // amount: null -> kolicina nije navedena ("po ukusu")
      { amount: null, unit: '', name: 'a pinch of black pepper' },
      { amount: 2, unit: 'tbsp', name: 'olive oil' },
    ],
    steps: [
      {
        title: 'Prep the chicken',
        description: 'Heat the oven to 200°C (180°C fan). Line a tray. Pat the chicken dry and cut into even strips.',
      },
      {
        title: 'Coat for crunch',
        description:
          'Put flour, beaten eggs, and panko in separate bowls. Mix paprika, salt, and pepper into the panko. Dip each strip in flour, egg, then panko.',
      },
      {
        title: 'Bake until golden',
        description:
          'Place on the tray and drizzle with oil. Bake for 25–30 min, turning halfway. The thickest part must reach 74°C.',
      },
      {
        title: 'Serve and enjoy',
        description: 'Serve hot with your favorite dip and a fresh salad. Add fries for a comforting homemade meal.',
      },
    ],
    origin: 'Novi Sad, Serbia',
    story: 'A weeknight favorite in our house: crunchy like takeaway, but baked at home.',
    grade: null,
  };

  private readonly recipes = signal<Recipe[]>(
    this.loadRecipes(),
  );

  private readonly recipeDetails: RecipeDetails[] = this.loadFromStorage(RECIPE_DETAILS_KEY, [
    this.mockRecipeDetails,
  ]);

  private readonly addedRecipes = signal<SavedRecipe[]>(
    this.loadFromStorage(ADDED_RECIPES_KEY, []),
  );

  readonly myRecipes = this.addedRecipes.asReadonly();

  private readonly allCards = computed<Recipe[]>(() => [
    ...this.recipes(),
    ...this.addedRecipes()
      .filter(recipe => recipe.status === 'PUBLISHED')
      .map(recipe => this.toCard(recipe)),
  ]);

  private readonly pantryRecipeIds = new Set([
    'crispy-chickpea-bowls',
    'fridge-raid-fried-rice',
    'simple-lentil-soup',
  ]);

  getLatestRecipes(limit = 3): readonly Recipe[] {
    return [...this.allCards()]
      .sort((left, right) => Date.parse(right.releaseDate) - Date.parse(left.releaseDate))
      .slice(0, limit);
  }

  getPopularRecipes(limit = 3): readonly Recipe[] {
    return [...this.allCards()]
      .sort((left, right) => right.grade - left.grade)
      .slice(0, limit);
  }

  getPantryRecipes(): readonly Recipe[] {
    return this.allCards().filter(recipe => this.pantryRecipeIds.has(recipe.id));
  }

  getRecipeDetails(id: string): RecipeDetails {
    const added = this.addedRecipes().find(recipe => recipe.id === id);
    if (added) {
      return this.toDetails(added);
    }
    const found = this.recipeDetails.find(recipe => recipe.id === id);
    if (found) {
      return found;
    }

    const card = this.allCards().find(recipe => recipe.id === id);
    if (card) {
      return this.toCardDetails(card);
    }

    return {
      ...this.mockRecipeDetails,
      id,
      name: id.replaceAll('-', ' '),
      description: 'Recipe details are not available.',
      author: '',
      mealType: '',
      dishType: '',
      dietType: '',
      allergens: [],
      servings: 1,
      time: 0,
      imageUrl: '',
      ingredients: [],
      steps: [],
      origin: '',
      story: '',
    };
  }

  addRecipe(recipe: NewRecipe): SavedRecipe | null {
    const saved: SavedRecipe = {
      ...recipe,
      id: crypto.randomUUID(),              // jedinstven id koji generise internet citac
      createdAt: new Date().toISOString(),
    };

    const next = [...this.addedRecipes(), saved];

    if (!this.saveToStorage(ADDED_RECIPES_KEY, next)) {
      return null;
    }
    this.addedRecipes.set(next);
    return saved;
  }

  isOwnedBy(id: string, username: string | undefined): boolean {
    if (!username) return false;
    return this.addedRecipes().some(recipe => recipe.id === id && recipe.authorUsername === username);
  }

  getOwnRecipe(id: string, username: string | undefined): SavedRecipe | undefined {
    return this.addedRecipes().find(recipe => recipe.id === id && recipe.authorUsername === username);
  }

  updateRecipe(id: string, changes: NewRecipe, username: string | undefined): string | null {
    const current = this.getOwnRecipe(id, username);
    if (!current) {
      return 'You can only edit your own recipes.';
    }

    const updated: SavedRecipe = {
      ...changes,
      id: current.id,
      createdAt: current.createdAt,
      author: current.author,
      authorUsername: current.authorUsername,
    };

    const next = this.addedRecipes().map(recipe => (recipe.id === id ? updated : recipe));
    if (!this.saveToStorage(ADDED_RECIPES_KEY, next)) {
      return 'Your changes could not be saved because browser storage is full. Try fewer or smaller photos.';
    }
    this.addedRecipes.set(next);
    return null;
  }

  deleteRecipe(id: string, username: string | undefined): string | null {
    if (!this.isOwnedBy(id, username)) {
      return 'You can only delete your own recipes.';
    }

    const next = this.addedRecipes().filter(recipe => recipe.id !== id);
    if (!this.saveToStorage(ADDED_RECIPES_KEY, next)) {
      return 'The recipe could not be deleted. Please try again.';
    }
    this.addedRecipes.set(next);
    return null;
  }

  // POST /api/recipes - salje novi recept bekendu.
  createRecipe(request: CreateRecipeRequest): Observable<ApiRecipe> {
    return this.http.post<ApiRecipe>(`${API_URL}/api/recipes`, request);
  }

  // GET /api/recipes/{id}
  fetchRecipe(id: string): Observable<RecipeDetails> {
    return this.http
      .get<ApiRecipe>(`${API_URL}/api/recipes/${id}`)
      .pipe(map(recipe => this.apiToDetails(recipe)));
  }

  isBackendId(id: string): boolean {
    return /^\d+$/.test(id);
  }

  private apiToDetails(recipe: ApiRecipe): RecipeDetails {
    const story = recipe.story ?? '';
    return {
      id: String(recipe.id),
      name: recipe.name,
      description: this.shortText(story),
      author: recipe.authorFullName || recipe.authorUsername,
      mealType: labelOf(MEAL_TYPES, recipe.mealType),
      dishType: labelOf(DISH_TYPES, recipe.dishType),
      dietType: labelOf(DIET_TYPES, recipe.dietType),
      allergens: [],
      servings: recipe.servings,
      time: recipe.time,
      imageUrl: recipe.coverImage ?? '',
      ingredients: recipe.ingredients.map(item => ({
        amount: item.amount,
        unit: item.amount === null || item.unit === 'piece' ? '' : (item.unit ?? ''),
        name:
          item.amount === null ? `${labelOf(INGREDIENT_OPTIONS, item.ingredient)}, to taste` : labelOf(INGREDIENT_OPTIONS, item.ingredient),
      })),
      // bekend vraca korake vec sortirane po stepOrder
      steps: recipe.steps.map(step => ({
        title: step.title ?? '',
        description: step.description,
      })),
      origin: recipe.origin ?? '',
      story,
      grade: null, // ocene jos ne postoje
    };
  }

  private toCard(recipe: SavedRecipe): Recipe {
    return {
      id: recipe.id,
      name: recipe.name,
      description: this.shortText(recipe.story),
      time: recipe.time ?? 0,
      category: labelOf(MEAL_TYPES, recipe.mealType),
      imageUrl: recipe.coverImage ?? '',
      releaseDate: recipe.createdAt,
      grade: 0,
    };
  }

  private toDetails(recipe: SavedRecipe): RecipeDetails {
    return {
      id: recipe.id,
      name: recipe.name,
      description: this.shortText(recipe.story),
      author: recipe.author,
      mealType: labelOf(MEAL_TYPES, recipe.mealType),
      dishType: labelOf(DISH_TYPES, recipe.dishType),
      dietType: labelOf(DIET_TYPES, recipe.dietType),
      allergens: recipe.allergens.map(value => labelOf(ALLERGENS, value)),
      servings: recipe.servings ?? 1,
      time: recipe.time ?? 0,
      imageUrl: recipe.coverImage ?? '',
      ingredients: recipe.ingredients.map(item => ({
        amount: item.amount,
        unit: item.amount === null || item.unit === 'piece' ? '' : item.unit,
        name:
          item.amount === null
            ? `${labelOf(INGREDIENT_OPTIONS, item.ingredient)}, to taste`
            : labelOf(INGREDIENT_OPTIONS, item.ingredient),
      })),
      steps: recipe.steps,
      origin: recipe.origin,
      story: recipe.story,
      grade: null,
    };
  }

  private toCardDetails(recipe: Recipe): RecipeDetails {
    return {
      id: recipe.id,
      name: recipe.name,
      description: recipe.description,
      author: 'Recipes community',
      mealType: recipe.category,
      dishType: '',
      dietType: '',
      allergens: [],
      servings: 1,
      time: recipe.time,
      imageUrl: recipe.imageUrl,
      ingredients: [],
      steps: [],
      origin: '',
      story: '',
      grade: recipe.grade,
    };
  }

  private shortText(text: string, max = 120): string {
    return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
  }

  private loadRecipes(): Recipe[] {
    const stored = this.loadFromStorage(RECIPES_KEY, this.initialRecipes);
    const storedIds = new Set(stored.map(recipe => recipe.id));
    const recipes = [
      ...stored,
      ...this.initialRecipes.filter(recipe => !storedIds.has(recipe.id)),
    ];

    if (recipes.length !== stored.length) {
      this.saveToStorage(RECIPES_KEY, recipes);
    }
    return recipes;
  }

  private loadFromStorage<T>(key: string, initial: T[]): T[] {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        return JSON.parse(raw) as T[];
      }
    } catch {
      return initial;
    }
    this.saveToStorage(key, initial);
    return initial;
  }

  private saveToStorage<T>(key: string, items: T[]): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(items));
      return true;
    } catch {
      console.warn(`Could not save "${key}" to localStorage (storage may be full).`);
      return false;
    }
  }
}