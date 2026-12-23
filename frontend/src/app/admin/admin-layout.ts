import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <nav aria-label="Administration">
      <a routerLink="catalog" routerLinkActive="active" ariaCurrentWhenActive="page">Categories</a>
      <a routerLink="reports" routerLinkActive="active" ariaCurrentWhenActive="page">Reports</a>
    </nav>
    <router-outlet />
  `,
  styles: `
    nav {
      display: flex;
      gap: 1.5rem;
      max-width: 68rem;
      margin: 0 auto 1.25rem;
      overflow-x: auto;
      border-bottom: 1px solid var(--color-border);
    }
    a {
      padding: 0.65rem 0.25rem;
      border-bottom: 3px solid transparent;
      color: var(--color-text-muted);
      font-weight: 700;
      text-decoration: none;
      white-space: nowrap;
    }
    a:hover, a.active {
      color: var(--color-brand);
    }
    a.active {
      border-color: currentColor;
    }
    a:focus-visible {
      outline-offset: -3px;
    }
  `,
})
export class AdminLayout {}
