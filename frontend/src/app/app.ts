import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { UserService } from './user.service';
import { NotificationService } from './notifications/notification.service';

@Component({
  selector: 'app-root',
  host: { '(window:scroll)': 'updateBackToTop()' },
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private userService = inject(UserService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);

  readonly currentYear = new Date().getFullYear();

  readonly currentUser = this.userService.currentUser;
  readonly unreadNotifications = this.notificationService.unreadCount;
  readonly toastNotification = this.notificationService.toastNotification;

  readonly initials = computed(() => {
    const name = this.currentUser()?.fullName?.trim() ?? '';
    if (!name) return '?';
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  });

  readonly showBackToTop = signal(false);

  updateBackToTop(): void {
    this.showBackToTop.set(window.scrollY > 300);
  }

  scrollToTop(): void {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  dismissNotificationToast(): void {
    this.notificationService.dismissToast();
  }

  logout(): void {
    this.userService.logout();
    this.router.navigateByUrl('/login');
  }
}