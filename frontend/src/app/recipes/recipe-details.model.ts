export interface SelectOption {
    readonly value: string;
    readonly label: string;
}

export const MEAL_TYPES: readonly SelectOption[] = [
    { value: 'BREAKFAST', label: 'Breakfast' },
    { value: 'LUNCH', label: 'Lunch' },
    { value: 'DINNER', label: 'Dinner' },
    { value: 'MAINS', label: 'Mains' },
    { value: 'APPETIZERS', label: 'Appetizers' },
    { value: 'SALADS', label: 'Salads' },
    { value: 'DESSERTS', label: 'Desserts' },
    { value: 'DRINKS', label: 'Drinks' },
];

export const DISH_TYPES: readonly SelectOption[] = [
    { value: 'SOUP', label: 'Soup' },
    { value: 'STEW', label: 'Stew' },
    { value: 'PASTA', label: 'Pasta' },
    { value: 'PIZZA', label: 'Pizza' },
    { value: 'SANDWICH', label: 'Sandwich' },
    { value: 'BURGER', label: 'Burger' },
    { value: 'RISOTTO', label: 'Risotto' },
    { value: 'MEAT_DISH', label: 'Meat dish' },
    { value: 'FISH_DISH', label: 'Fish dish' },
    { value: 'VEGETABLE_DISH', label: 'Vegetable dish' },
    { value: 'BAKERY', label: 'Bakery product' },
    { value: 'CAKE', label: 'Cake' },
    { value: 'TORTE', label: 'Torte' },
    { value: 'PANCAKES', label: 'Pancakes' },
];

export const DIET_TYPES: readonly SelectOption[] = [
    { value: 'VEGETARIAN', label: 'Vegetarian' },
    { value: 'VEGAN', label: 'Vegan' },
    { value: 'FASTING', label: 'Fasting' },
    { value: 'NON_FASTING', label: 'Non-fasting' },
    { value: 'CHRONO', label: 'Chrono' },
    { value: 'PESCATARIAN', label: 'Pescatarian' },
];

export const ALLERGENS: readonly SelectOption[] = [
    { value: 'GLUTEN', label: 'Gluten' },
    { value: 'MILK', label: 'Milk' },
    { value: 'EGGS', label: 'Eggs' },
    { value: 'PEANUTS', label: 'Peanuts' },
    { value: 'TREE_NUTS', label: 'Tree nuts' },
    { value: 'SOY', label: 'Soy' },
    { value: 'FISH', label: 'Fish' },
    { value: 'SHELLFISH', label: 'Shellfish' },
    { value: 'SESAME', label: 'Sesame' },
];

export const INGREDIENT_OPTIONS: readonly SelectOption[] = [
    { value: 'CHICKEN_BREAST', label: 'Chicken breast' },
    { value: 'FLOUR', label: 'Plain flour' },
    { value: 'EGGS', label: 'Eggs' },
    { value: 'PANKO', label: 'Panko breadcrumbs' },
    { value: 'PAPRIKA', label: 'Smoked paprika' },
    { value: 'SALT', label: 'Salt' },
    { value: 'BLACK_PEPPER', label: 'Black pepper' },
    { value: 'OLIVE_OIL', label: 'Olive oil' },
    { value: 'MILK', label: 'Milk' },
    { value: 'BUTTER', label: 'Butter' },
    { value: 'TOMATOES', label: 'Tomatoes' },
    { value: 'ONION', label: 'Onion' },
    { value: 'GARLIC', label: 'Garlic' },
    { value: 'RICE', label: 'Rice' },
    { value: 'PASTA', label: 'Pasta' },
];

export const UNITS: readonly SelectOption[] = [
    { value: 'g', label: 'g' },
    { value: 'kg', label: 'kg' },
    { value: 'ml', label: 'ml' },
    { value: 'l', label: 'l' },
    { value: 'tsp', label: 'tsp' },
    { value: 'tbsp', label: 'tbsp' },
    { value: 'cup', label: 'cup' },
    { value: 'piece', label: 'piece' },
    { value: 'pinch', label: 'pinch' },
];

export interface RecipeIngredient {
    readonly amount: number | null;
    readonly unit: string;
    readonly name: string;
}

export interface RecipeStep {
    readonly title: string;
    readonly description: string;
}

export interface RecipeDetails {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly author: string;
    readonly authorUsername: string;
    readonly status: RecipeStatus;
    readonly mealType: string;
    readonly dishType: string;
    readonly dietType: string;
    readonly allergens: readonly string[];
    readonly servings: number; 
    readonly time: number;              // vreme pripreme u minutima
    readonly imageUrl: string;
    readonly ingredients: readonly RecipeIngredient[];
    readonly steps: readonly RecipeStep[];
    readonly origin: string;
    readonly story: string;
    readonly averageRating: number | null;
    readonly ratingCount: number;
}

export type RecipeStatus = 'PUBLISHED' | 'DRAFT';

export interface NewRecipeIngredient {
    readonly ingredient: string;
    readonly amount: number | null;
    readonly unit: string;
}

export interface NewRecipe {
    readonly name: string;
    readonly author: string;
    readonly authorUsername: string;
    readonly servings: number | null;
    readonly time: number | null;
    readonly mealType: string;
    readonly dishType: string;
    readonly dietType: string;
    readonly allergens: readonly string[];
    readonly ingredients: readonly NewRecipeIngredient[];
    readonly steps: readonly RecipeStep[];
    readonly origin: string;
    readonly story: string;
    readonly videoPath: string;
    readonly coverImage: string | null;
    readonly additionalImages: readonly string[];
    readonly status: RecipeStatus;
}

export function labelOf(options: readonly SelectOption[], value: string): string {
    return options.find(option => option.value === value)?.label ?? value;
}

// modeli za komunikaciju sa bekendom (/api/recipes)

// Telo zahteva za POST /api/recipes.
export interface CreateRecipeRequest {
    readonly name: string;
    readonly servings: number | null;
    readonly time: number | null;
    readonly mealType: string;
    readonly dishType: string;
    readonly dietType: string;
    readonly ingredients: readonly NewRecipeIngredient[];
    readonly steps: readonly RecipeStep[];
    readonly origin: string;
    readonly story: string;
    readonly coverImage: string | null;
    readonly status: RecipeStatus;
}

// jedan sastojak u odgovoru bekenda (RecipeResponse.IngredientResponse)
export interface ApiRecipeIngredient {
    readonly id: number;
    readonly ingredient: string;
    readonly amount: number | null;
    readonly unit: string | null;
}

// jedan korak u odgovoru bekenda (RecipeResponse.StepResponse)
export interface ApiRecipeStep {
    readonly id: number;
    readonly stepOrder: number;
    readonly title: string | null;
    readonly description: string;
}

// ceo recept kako ga vraca bekend (RecipeResponse.java)
export interface ApiRecipe {
    readonly averageRating: number | null;
    readonly ratingCount: number;
    readonly id: number;
    readonly name: string;
    readonly servings: number;
    readonly time: number;
    readonly mealType: string;
    readonly dishType: string;
    readonly dietType: string;
    readonly origin: string | null;
    readonly story: string | null;
    readonly coverImage: string | null;
    readonly status: RecipeStatus;
    readonly authorUsername: string;
    readonly authorFullName: string;
    readonly authorRegion: string | null;
    readonly createdAt: string;
    readonly ingredients: readonly ApiRecipeIngredient[];
    readonly steps: readonly ApiRecipeStep[];
}