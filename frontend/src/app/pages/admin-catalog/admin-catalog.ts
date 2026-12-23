import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AdminCatalogService,
  CATALOG_SECTIONS,
  CatalogItem,
  CatalogKey,
  CatalogSection,
} from '../../admin/admin-catalog.service';

@Component({
  selector: 'app-admin-catalog',
  imports: [FormsModule],
  templateUrl: './admin-catalog.html',
  styleUrl: './admin-catalog.css',
})
export class AdminCatalog {
  private readonly catalogService = inject(AdminCatalogService);

  readonly sections = CATALOG_SECTIONS;
  activeKey: CatalogKey = 'mealTypes';
  searchTerm = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  pageSize = 8;
  currentPage = 1;

  editorOpen = false;
  editingId: string | null = null;
  entryName = '';
  entryDescription = '';
  formError = '';
  successMessage = '';
  pendingDeleteId: string | null = null;

  get section(): CatalogSection {
    return this.sections.find(item => item.key === this.activeKey) ?? this.sections[0];
  }

  get allItems(): readonly CatalogItem[] {
    return this.catalogService.getItems(this.activeKey);
  }

  catalogServiceCount(key: CatalogKey): number {
    return this.catalogService.getItems(key).length;
  }

  get filteredItems(): CatalogItem[] {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    return [...this.allItems]
      .filter(item => !query || `${item.name} ${item.description}`.toLocaleLowerCase().includes(query))
      .sort((left, right) => {
        const result = left.name.localeCompare(right.name);
        return this.sortDirection === 'asc' ? result : -result;
      });
  }

  get paginatedItems(): CatalogItem[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredItems.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredItems.length / this.pageSize));
  }

  get firstVisibleItem(): number {
    return this.filteredItems.length ? (this.currentPage - 1) * this.pageSize + 1 : 0;
  }

  get lastVisibleItem(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredItems.length);
  }

  selectSection(key: CatalogKey): void {
    this.activeKey = key;
    this.searchTerm = '';
    this.currentPage = 1;
    this.sortDirection = 'asc';
    this.closeEditor();
    this.pendingDeleteId = null;
    this.successMessage = '';
  }

  onSearch(value: string): void {
    this.searchTerm = value;
    this.currentPage = 1;
    this.pendingDeleteId = null;
  }

  toggleSort(): void {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.currentPage = 1;
  }

  changePageSize(value: number): void {
    this.pageSize = Number(value);
    this.currentPage = 1;
  }

  changePage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  openCreateForm(): void {
    this.editingId = null;
    this.entryName = '';
    this.entryDescription = '';
    this.formError = '';
    this.successMessage = '';
    this.editorOpen = true;
    this.pendingDeleteId = null;
  }

  openEditForm(item: CatalogItem): void {
    this.editingId = item.id;
    this.entryName = item.name;
    this.entryDescription = item.description;
    this.formError = '';
    this.successMessage = '';
    this.editorOpen = true;
    this.pendingDeleteId = null;
  }

  closeEditor(): void {
    this.editorOpen = false;
    this.editingId = null;
    this.entryName = '';
    this.entryDescription = '';
    this.formError = '';
  }

  saveEntry(): void {
    const name = this.entryName.trim();
    const description = this.entryDescription.trim();
    this.formError = '';
    this.successMessage = '';

    if (!name) {
      this.formError = 'Enter a name for this item.';
      return;
    }
    if (name.length > 60) {
      this.formError = 'The name cannot be longer than 60 characters.';
      return;
    }
    if (description.length > 180) {
      this.formError = 'The description cannot be longer than 180 characters.';
      return;
    }

    const message = this.editingId ? 'Item updated successfully.' : 'Item added successfully.';
    this.catalogService.save(this.activeKey, this.editingId, name, description).subscribe({
      next: () => {
        this.closeEditor();
        this.successMessage = message;
        this.currentPage = 1;
      },
      error: error => this.formError = error.status === 409
        ? 'An item with this name already exists in this section.'
        : 'The item was not saved. Please try again.',
    });
  }

  askToDelete(item: CatalogItem): void {
    this.pendingDeleteId = item.id;
    this.successMessage = '';
    this.closeEditor();
  }

  cancelDelete(): void {
    this.pendingDeleteId = null;
  }

  deleteEntry(item: CatalogItem): void {
    this.pendingDeleteId = null;
    this.catalogService.deleteItem(item.id).subscribe({
      next: () => {
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        this.successMessage = 'Item deleted successfully.';
      },
      error: () => this.successMessage = 'The item was not deleted. Please try again.',
    });
  }

  constructor() {
    this.catalogService.load();
  }
}
