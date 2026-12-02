import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { UserService } from './user.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly currentYear = new Date().getFullYear();

  readonly currentUser = this.userService.currentUser;

  readonly initials = computed(() => {
    const name = this.currentUser()?.fullName?.trim() ?? '';
    if (!name) return '?';
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  });

  logout(): void {
    this.userService.logout();
    this.router.navigateByUrl('/login');
  }
}