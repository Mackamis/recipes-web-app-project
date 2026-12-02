import { Injectable, signal } from '@angular/core';

export type CatalogKey =
  | 'mealTypes'
  | 'dishTypes'
  | 'dietaryTypes'
  | 'foodCategories'
  | 'allergens';

export interface CatalogItem {
  id: string;
  name: string;
  description: string;
}

export interface CatalogSection {
  key: CatalogKey;
  label: string;
  title: string;
  description: string;
}

export const CATALOG_SECTIONS: readonly CatalogSection[] = [
  {
    key: 'mealTypes',
    label: 'Meal types',
    title: 'Meal types',
    description: 'Organise recipes by the meal they belong to.',
  },
  {
    key: 'dishTypes',
    label: 'Dish types',
    title: 'Dish types',
    description: 'Manage the kinds of dishes users can assign to recipes.',
  },
  {
    key: 'dietaryTypes',
    label: 'Dietary types',
    title: 'Dietary types',
    description: 'Maintain dietary classifications used when recipes are created and searched.',
  },
  {
    key: 'foodCategories',
    label: 'Food categories',
    title: 'Food categories',
    description: 'Manage the categories used to organise ingredients.',
  },
  {
    key: 'allergens',
    label: 'Allergens',
    title: 'Allergens',
    description: 'Maintain allergens that can be associated with ingredients.',
  },
] as const;

interface CatalogState {
  mealTypes: CatalogItem[];
  dishTypes: CatalogItem[];
  dietaryTypes: CatalogItem[];
  foodCategories: CatalogItem[];
  allergens: CatalogItem[];
}

const STORAGE_KEY = 'recipeAdminCatalog';

const DEFAULT_CATALOG: CatalogState = {
  mealTypes: [
    'Breakfast', 'Lunch', 'Dinner', 'Main dishes', 'Appetizers', 'Salads', 'Desserts', 'Drinks',
  ].map(name => ({ id: `meal-${slug(name)}`, name, description: '' })),
  dishTypes: [
    'Soup', 'Stew', 'Pasta', 'Pizza', 'Sandwich', 'Burger', 'Risotto', 'Meat dish',
    'Fish dish', 'Vegetable dish', 'Bakery product', 'Cake', 'Pie', 'Pancakes',
  ].map(name => ({ id: `dish-${slug(name)}`, name, description: '' })),
  dietaryTypes: [
    'Vegetarian', 'Vegan', 'Fasting', 'Non-fasting', 'Chrono', 'Pescatarian',
  ].map(name => ({ id: `diet-${slug(name)}`, name, description: '' })),
  foodCategories: [
    'Vegetables', 'Fruits', 'Meat', 'Fish', 'Dairy products', 'Grains', 'Spices', 'Nuts',
  ].map(name => ({ id: `food-${slug(name)}`, name, description: '' })),
  allergens: [
    { id: 'allergen-milk', name: 'Milk', description: 'Associated with milk and dairy ingredients.' },
    { id: 'allergen-gluten', name: 'Gluten', description: 'For example, gluten from wheat.' },
    { id: 'allergen-peanuts', name: 'Peanuts', description: 'Associated with peanuts and peanut ingredients.' },
  ],
};

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

@Injectable({ providedIn: 'root' })
export class AdminCatalogService {
  readonly catalog = signal<CatalogState>(this.loadCatalog());

  getItems(section: CatalogKey): readonly CatalogItem[] {
    return this.catalog()[section];
  }

  addItem(section: CatalogKey, name: string, description: string): string | null {
    const duplicate = this.hasDuplicate(section, name);
    if (duplicate) return 'An item with this name already exists in this section.';

    const item: CatalogItem = {
      id: this.createId(),
      name: name.trim(),
      description: description.trim(),
    };

    this.catalog.update(current => ({
      ...current,
      [section]: [...current[section], item],
    }));
    this.persist();
    return null;
  }

  updateItem(section: CatalogKey, id: string, name: string, description: string): string | null {
    const duplicate = this.hasDuplicate(section, name, id);
    if (duplicate) return 'An item with this name already exists in this section.';

    this.catalog.update(current => ({
      ...current,
      [section]: current[section].map(item =>
        item.id === id ? { ...item, name: name.trim(), description: description.trim() } : item,
      ),
    }));
    this.persist();
    return null;
  }

  deleteItem(section: CatalogKey, id: string): void {
    this.catalog.update(current => ({
      ...current,
      [section]: current[section].filter(item => item.id !== id),
    }));
    this.persist();
  }

  private hasDuplicate(section: CatalogKey, name: string, exceptId?: string): boolean {
    const normalisedName = name.trim().toLocaleLowerCase();
    return this.catalog()[section].some(item =>
      item.id !== exceptId && item.name.trim().toLocaleLowerCase() === normalisedName,
    );
  }

  private loadCatalog(): CatalogState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_CATALOG;

      const saved = JSON.parse(raw) as Partial<CatalogState>;
      return {
        mealTypes: this.validItems(saved.mealTypes, DEFAULT_CATALOG.mealTypes),
        dishTypes: this.validItems(saved.dishTypes, DEFAULT_CATALOG.dishTypes),
        dietaryTypes: this.validItems(saved.dietaryTypes, DEFAULT_CATALOG.dietaryTypes),
        foodCategories: this.validItems(saved.foodCategories, DEFAULT_CATALOG.foodCategories),
        allergens: this.validItems(saved.allergens, DEFAULT_CATALOG.allergens),
      };
    } catch {
      return DEFAULT_CATALOG;
    }
  }

  private validItems(value: unknown, fallback: CatalogItem[]): CatalogItem[] {
    if (!Array.isArray(value)) return [...fallback];
    return value.filter((item): item is CatalogItem =>
      !!item && typeof item.id === 'string' && typeof item.name === 'string'
      && typeof item.description === 'string',
    );
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.catalog()));
    } catch {
      console.warn('Could not save the admin catalog to localStorage.');
    }
  }

  private createId(): string {
    return globalThis.crypto?.randomUUID?.()
      ?? `catalog-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
