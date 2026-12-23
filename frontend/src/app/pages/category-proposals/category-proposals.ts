import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminCatalogService } from '../../admin/admin-catalog.service';
import { UserService } from '../../user.service';

export interface CategoryProposal {
  id: number; author: string; item: string; name: string; explanation: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'ALTERNATIVE'; adminNote: string | null;
}
const API = 'http://localhost:8080/api/category-proposals';

@Component({
  selector: 'app-category-proposals',
  imports: [FormsModule],
  templateUrl: './category-proposals.html',
})
export class CategoryProposals {
  private readonly http = inject(HttpClient);
  private readonly catalog = inject(AdminCatalogService);
  private readonly users = inject(UserService);
  readonly proposals = signal<CategoryProposal[]>([]);
  readonly error = signal('');
  form = { item: '', name: '', explanation: '' };
  get isAdmin() { return this.users.currentUser()?.role === 'ADMIN'; }

  constructor() { this.load(); }

  load() {
    this.http.get<CategoryProposal[]>(API).subscribe({
      next: list => this.proposals.set(list),
      error: () => this.error.set('Proposals could not be loaded.'),
    });
  }

  send() {
    this.error.set('');
    this.http.post(API, this.form).subscribe({
      next: () => { this.form = { item: '', name: '', explanation: '' }; this.load(); },
      error: () => this.error.set('The proposal was not sent. Please try again.'),
    });
  }

  decide(p: CategoryProposal, status: CategoryProposal['status'], note: string) {
    if (status === 'ALTERNATIVE' && !note.trim()) {
      this.error.set('Write the suggested category in the note.');
      return;
    }
    this.error.set('');
    this.http.patch(`${API}/${p.id}`, { status, note }).subscribe({
      next: () => {
        if (status === 'ACCEPTED') this.catalog.addItem('foodCategories', p.name, '');
        this.load();
      },
      error: () => this.error.set('The decision was not saved.'),
    });
  }
}
