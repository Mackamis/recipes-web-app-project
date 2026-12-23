import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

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

interface CatalogEntry extends CatalogItem { section: CatalogKey; }

const API = 'http://localhost:8080/api/catalog';

@Injectable({ providedIn: 'root' })
export class AdminCatalogService {
  private readonly http = inject(HttpClient);
  private readonly entries = signal<CatalogEntry[]>([]);
  readonly loadError = signal('');

  getItems(section: CatalogKey): readonly CatalogItem[] {
    return this.entries().filter(item => item.section === section);
  }

  load(): void {
    this.http.get<CatalogEntry[]>(API).subscribe({
      next: list => { this.entries.set(list); this.loadError.set(''); },
      error: () => this.loadError.set('The catalog could not be loaded.'),
    });
  }

  save(section: CatalogKey, id: string | null, name: string, description: string): Observable<unknown> {
    const body = { section, name, description };
    const request = id
      ? this.http.put<CatalogEntry>(`${API}/${id}`, body)
      : this.http.post<CatalogEntry>(API, body);
    return request.pipe(tap(() => this.load()));
  }

  deleteItem(id: string): Observable<unknown> {
    return this.http.delete(`${API}/${id}`).pipe(tap(() => this.load()));
  }
}
