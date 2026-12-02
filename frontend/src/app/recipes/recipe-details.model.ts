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
    readonly grade: number | null;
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

export interface SavedRecipe extends NewRecipe {
    readonly id: string;
    readonly createdAt: string;
}

export function labelOf(options: readonly SelectOption[], value: string): string {
    return options.find(option => option.value === value)?.label ?? value;
}