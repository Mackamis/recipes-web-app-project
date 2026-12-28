import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Recipe } from './recipe.model';
import {
  ApiRecipe,
  CreateRecipeRequest,
  DIET_TYPES,
  DISH_TYPES,
  INGREDIENT_OPTIONS,
  MEAL_TYPES,
  RecipeDetails,
  labelOf,
} from './recipe-details.model';

const API_URL = 'http://localhost:8080';  // adresa Spring Boot bekenda

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private http = inject(HttpClient);

  // GET /api/recipes/latest, najnoviji objavljeni recepti za pocetnu stranicu
  fetchLatestRecipes(): Observable<Recipe[]> {
    return this.http
      .get<ApiRecipe[]>(`${API_URL}/api/recipes/latest`)
      .pipe(map(recipes => recipes.map(recipe => this.apiToCard(recipe))));
  }

  fetchPopularRecipes(): Observable<Recipe[]> {
    return this.http
      .get<ApiRecipe[]>(`${API_URL}/api/recipes/popular`)
      .pipe(map(recipes => recipes.map(recipe => this.apiToCard(recipe))));
  }

  // POST /api/recipes, salje novi recept bekendu
  createRecipe(request: CreateRecipeRequest): Observable<ApiRecipe> {
    return this.http.post<ApiRecipe>(`${API_URL}/api/recipes`, request);
  }

  // GET /api/recipes/mine, svi recepti prijavljenog korisnika (i draftovi), najnoviji su prvi
  fetchMyRecipes(): Observable<ApiRecipe[]> {
    return this.http.get<ApiRecipe[]>(`${API_URL}/api/recipes/mine`);
  }

  // GET /api/recipes/{id}, recept tacno onakav kakav ga vraca bekend
  fetchApiRecipe(id: string): Observable<ApiRecipe> {
    return this.http.get<ApiRecipe>(`${API_URL}/api/recipes/${id}`);
  }

  // isti recept, ali pripremljen za prikaz (npr. "LUNCH" postaje "Lunch")
  fetchRecipe(id: string): Observable<RecipeDetails> {
    return this.fetchApiRecipe(id).pipe(map(recipe => this.apiToDetails(recipe)));
  }

  // PUT /api/recipes/{id}, bekend dozvoljava izmenu samo autoru
  updateRecipe(id: string, request: CreateRecipeRequest): Observable<ApiRecipe> {
    return this.http.put<ApiRecipe>(`${API_URL}/api/recipes/${id}`, request);
  }

  // DELETE /api/recipes/{id}, bekend dozvoljava brisanje samo autoru i vraca prazan odgovor
  deleteRecipe(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/api/recipes/${id}`);
  }

  isBackendId(id: string): boolean {
    return /^\d+$/.test(id);
  }

  // pravi karticu za pocetnu stranicu od recepta koji je vratio bekend
  private apiToCard(recipe: ApiRecipe): Recipe {
    return {
      id: String(recipe.id),
      name: recipe.name,
      description: this.shortText(recipe.story ?? ''),  // recept nema poseban opis, pa koristimo pocetak price
      time: recipe.time,
      averageRating: recipe.averageRating,
      ratingCount: recipe.ratingCount,
      category: labelOf(MEAL_TYPES, recipe.mealType),
      imageUrl: recipe.coverImage ?? '',
    };
  }

  private apiToDetails(recipe: ApiRecipe): RecipeDetails {
    const story = recipe.story ?? '';
    return {
      id: String(recipe.id),
      name: recipe.name,
      description: this.shortText(story),
      author: recipe.authorFullName || recipe.authorUsername,
      authorUsername: recipe.authorUsername,
      status: recipe.status,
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
          item.amount === null
            ? `${labelOf(INGREDIENT_OPTIONS, item.ingredient)}, to taste`
            : labelOf(INGREDIENT_OPTIONS, item.ingredient),
      })),
      // bekend vraca korake vec sortirane po stepOrder
      steps: recipe.steps.map(step => ({
        title: step.title ?? '',
        description: step.description,
      })),
      origin: recipe.origin ?? '',
      story,
      averageRating: recipe.averageRating,
      ratingCount: recipe.ratingCount,
    };
  }

  // skracuje dugacak tekst i dodaje tri tacke na kraj
  private shortText(text: string, max = 120): string {
    return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
  }
}