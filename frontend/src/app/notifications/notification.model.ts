export type NotificationType =
  | 'REPORT'
  | 'CATEGORY_PROPOSAL'
  | 'PANTRY_EXPIRY'
  | 'SHOPPING_REMINDER'
  | 'SYSTEM';

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  targetUrl: string | null;
  read: boolean;
  createdAt: string;
}

export interface NewNotification {
  type: NotificationType;
  title: string;
  message: string;
  targetUrl?: string | null;
}
