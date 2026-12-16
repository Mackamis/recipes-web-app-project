import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, switchMap, timer } from 'rxjs';
import { UserService } from '../user.service';
import { NewNotification, NotificationItem } from './notification.model';

const API_URL = 'http://localhost:8080/api/notifications';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly userService = inject(UserService);

  readonly notifications = signal<NotificationItem[]>([]);
  readonly unreadCount = computed(() => this.notifications().filter(item => !item.read).length);
  readonly toastNotification = signal<NotificationItem | null>(null);

  constructor() {
    effect(onCleanup => {
      const user = this.userService.currentUser();

      if (!user) {
        this.notifications.set([]);
        this.toastNotification.set(null);
        return;
      }

      let firstLoad = true;
      const subscription = timer(0, 10000)
        .pipe(
          switchMap(() => this.http.get<NotificationItem[]>(API_URL).pipe(catchError(() => of(null)))),
        )
        .subscribe(items => {
          if (!items) return;
          this.updateNotifications(items, !firstLoad);
          firstLoad = false;
        });

      onCleanup(() => subscription.unsubscribe());
    });

    effect(onCleanup => {
      const notification = this.toastNotification();
      if (!notification) return;
      const timeout = setTimeout(() => this.toastNotification.set(null), 6000);
      onCleanup(() => clearTimeout(timeout));
    });
  }

  refresh(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(API_URL).pipe(
      switchMap(items => {
        this.updateNotifications(items, false);
        return of(items);
      }),
    );
  }

  create(notification: NewNotification): Observable<NotificationItem> {
    return this.http.post<NotificationItem>(API_URL, notification).pipe(
      switchMap(created => {
        this.notifications.update(items => [created, ...items.filter(item => item.id !== created.id)]);
        return of(created);
      }),
    );
  }

  setReadStatus(id: number, read: boolean): Observable<NotificationItem> {
    return this.http.patch<NotificationItem>(`${API_URL}/${id}/read?read=${read}`, {}).pipe(
      switchMap(updated => {
        this.notifications.update(items => items.map(item => item.id === updated.id ? updated : item));
        return of(updated);
      }),
    );
  }

  markAllAsRead(): Observable<void> {
    return this.http.patch<void>(`${API_URL}/read-all`, {}).pipe(
      switchMap(() => {
        this.notifications.update(items => items.map(item => ({ ...item, read: true })));
        return of(undefined);
      }),
    );
  }

  dismissToast(): void {
    this.toastNotification.set(null);
  }

  private updateNotifications(items: NotificationItem[], showToast: boolean): void {
    const previousIds = new Set(this.notifications().map(item => item.id));
    const nextItems = [...items].sort(
      (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
    );
    this.notifications.set(nextItems);

    if (showToast) {
      const latestNew = nextItems.find(item => !previousIds.has(item.id));
      if (latestNew) this.toastNotification.set(latestNew);
    }
  }
}
