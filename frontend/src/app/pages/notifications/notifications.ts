import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationItem, NotificationType } from '../../notifications/notification.model';
import { NotificationService } from '../../notifications/notification.service';

@Component({
  selector: 'app-notifications',
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css',
})
export class Notifications {
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);

  readonly notifications = this.notificationService.notifications;
  readonly unreadCount = this.notificationService.unreadCount;
  activeFilter: 'ALL' | 'UNREAD' | 'READ' = 'ALL';
  errorMessage = '';
  updating = false;

  constructor() {
    this.notificationService.refresh().subscribe({
      error: () => this.errorMessage = 'Notifications could not be loaded. Please try again.',
    });
  }

  get filteredNotifications(): NotificationItem[] {
    return this.notifications().filter(item => {
      if (this.activeFilter === 'UNREAD') return !item.read;
      if (this.activeFilter === 'READ') return item.read;
      return true;
    });
  }

  get readCount(): number {
    return this.notifications().length - this.unreadCount();
  }

  setFilter(filter: 'ALL' | 'UNREAD' | 'READ'): void {
    this.activeFilter = filter;
  }

  markAllAsRead(): void {
    if (this.unreadCount() === 0 || this.updating) return;
    this.updating = true;
    this.errorMessage = '';
    this.notificationService.markAllAsRead().subscribe({
      next: () => this.updating = false,
      error: () => {
        this.updating = false;
        this.errorMessage = 'Notifications could not be updated. Please try again.';
      },
    });
  }

  toggleRead(notification: NotificationItem, event: Event): void {
    event.stopPropagation();
    this.errorMessage = '';
    this.notificationService.setReadStatus(notification.id, !notification.read).subscribe({
      error: () => this.errorMessage = 'Notification status could not be updated.',
    });
  }

  openFromKeyboard(notification: NotificationItem, event: Event): void {
    if (event.target !== event.currentTarget) return;
    this.openNotification(notification);
  }

  openNotification(notification: NotificationItem): void {
    const openTarget = () => {
      const target = notification.targetUrl;
      if (target && target.startsWith('/') && !target.startsWith('//')) {
        this.router.navigateByUrl(target);
      }
    };

    if (notification.read) {
      openTarget();
      return;
    }

    this.notificationService.setReadStatus(notification.id, true).subscribe({
      next: openTarget,
      error: () => this.errorMessage = 'Notification could not be marked as read.',
    });
  }

  typeLabel(type: NotificationType): string {
    const labels: Record<NotificationType, string> = {
      REPORT: 'Report',
      CATEGORY_PROPOSAL: 'Category proposal',
      PANTRY_EXPIRY: 'Pantry expiry',
      SHOPPING_REMINDER: 'Shopping reminder',
      SYSTEM: 'System',
    };
    return labels[type];
  }

  typeIcon(type: NotificationType): string {
    const icons: Record<NotificationType, string> = {
      REPORT: '⚑',
      CATEGORY_PROPOSAL: '＋',
      PANTRY_EXPIRY: '◷',
      SHOPPING_REMINDER: '▢',
      SYSTEM: '✦',
    };
    return icons[type];
  }
}
