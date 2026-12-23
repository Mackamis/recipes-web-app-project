import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import * as L from 'leaflet';
import { DISH_TYPES, MEAL_TYPES, ApiRecipe, labelOf } from '../../recipes/recipe-details.model';

interface Place { lat: number; lng: number; country: string; region: string; }

@Component({
  selector: 'app-recipe-map',
  imports: [FormsModule],
  templateUrl: './recipe-map.html',
  styles: '.map { height: 65vh; border-radius: 8px; }',
})
export class RecipeMap implements AfterViewInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly el = viewChild.required<ElementRef<HTMLElement>>('map');
  private map?: L.Map;
  private readonly layer = L.layerGroup();
  private recipes: ApiRecipe[] = [];
  private places: Record<string, Place | null> = {};
  private destroyed = false;
  readonly mealTypes = MEAL_TYPES;
  readonly dishTypes = DISH_TYPES;
  readonly status = signal('Loading recipes…');
  readonly countries = signal<string[]>([]);
  readonly regions = signal<string[]>([]);
  mode: 'origin' | 'authorRegion' = 'origin';
  filter = { dish: '', meal: '', country: '', region: '', min: null as number | null, max: null as number | null, unit: 1 };
  search = '';

  ngAfterViewInit() {
    this.map = L.map(this.el().nativeElement).setView([44.8, 20.5], 4);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(this.map);
    this.layer.addTo(this.map);
    try { this.places = JSON.parse(localStorage.getItem('geocache') ?? '{}'); } catch { this.places = {}; }
    this.http.get<ApiRecipe[]>('http://localhost:8080/api/recipes').subscribe({
      next: list => { this.recipes = list; void this.locate(); },
      error: () => this.status.set('Recipes could not be loaded.'),
    });
  }

  ngOnDestroy() { this.destroyed = true; this.map?.remove(); }

  // Nominatim allows one request per second
  private async geocode(query: string): Promise<Place | null> {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(query)}`;
    const [hit] = await (await fetch(url)).json();
    await new Promise(done => setTimeout(done, 1100));
    return hit ? { lat: +hit.lat, lng: +hit.lon, country: hit.address?.country ?? '',
      region: hit.address?.state ?? hit.address?.region ?? '' } : null;
  }

  async locate() {
    const names = new Set(this.recipes.flatMap(r => [r.origin, r.authorRegion]).filter((n): n is string => !!n));
    for (const name of names) {
      if (this.destroyed) return;
      if (name in this.places) continue;
      this.status.set(`Locating ${name}…`);
      try {
        this.places[name] = await this.geocode(name);
        localStorage.setItem('geocache', JSON.stringify(this.places));
      } catch { /* retried on the next visit */ }
      if (this.destroyed) return;
      this.render();
    }
    this.render();
  }

  render() {
    this.layer.clearLayers();
    const all = Object.values(this.places).filter((p): p is Place => !!p);
    this.countries.set([...new Set(all.map(p => p.country).filter(Boolean))].sort());
    this.regions.set([...new Set(all.map(p => p.region).filter(Boolean))].sort());
    const f = this.filter;
    const groups = new Map<string, HTMLElement>();
    let count = 0;
    for (const r of this.recipes) {
      const name = r[this.mode];
      const place = name ? this.places[name] : null;
      if (!name || !place
        || (f.dish && r.dishType !== f.dish) || (f.meal && r.mealType !== f.meal)
        || (f.country && place.country !== f.country) || (f.region && place.region !== f.region)
        || (f.min != null && r.time < f.min * f.unit) || (f.max != null && r.time > f.max * f.unit)) continue;
      let box = groups.get(name);
      if (!box) {
        box = document.createElement('div');
        box.style.cssText = 'max-height:240px;overflow:auto';
        groups.set(name, box);
        L.circleMarker([place.lat, place.lng], { radius: 10, color: '#2f6b4f' }).bindPopup(box).addTo(this.layer);
      }
      const card = document.createElement('button');
      card.className = 'btn btn-light text-start w-100 mb-1';
      if (r.coverImage) {
        const img = document.createElement('img');
        img.src = r.coverImage; img.alt = ''; img.width = 160;
        card.append(img);
      }
      const text = document.createElement('div');
      text.style.whiteSpace = 'pre-line';
      text.textContent = `${r.name}\nBy ${r.authorFullName}\n${labelOf(DISH_TYPES, r.dishType)}\nOrigin: ${r.origin || 'not given'}`;
      card.append(text);
      card.onclick = () => void this.router.navigate(['/recipes', r.id]);
      box.append(card);
      count++;
    }
    this.status.set(`${count} ${count === 1 ? 'recipe' : 'recipes'} on the map`);
  }

  async goTo() {
    if (!this.search.trim()) return;
    try {
      const place = await this.geocode(this.search);
      if (place) this.map?.setView([place.lat, place.lng], 6);
      else this.status.set('Place not found.');
    } catch { this.status.set('Search is unavailable right now.'); }
  }
}
