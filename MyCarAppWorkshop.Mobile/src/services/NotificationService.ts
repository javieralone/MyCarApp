import { Notification } from '../types';
import { createApiService } from '../config/api';

interface ApiNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  relatedVehicleId?: string | null;
  relatedTransferId?: string | null;
  createdAt?: string | null;
}

const api = createApiService();

const mapNotification = (notification: ApiNotification): Notification => ({
  id: notification.id,
  title: notification.title,
  message: notification.message,
  type: notification.type === 'transfer' ? 'transfer' : 'info',
  carId: notification.relatedVehicleId ?? undefined,
  transferId: notification.relatedTransferId ?? undefined,
  date: notification.createdAt ?? undefined,
  isRead: notification.isRead,
});

class NotificationService {
  async getAllNotifications(): Promise<Notification[]> {
    const notifications = await api.get<ApiNotification[]>('/notifications');
    return notifications.map(mapNotification);
  }

  async getUnreadCount(): Promise<number> {
    return api.get<number>('/notifications/unread-count');
  }

  async markAsRead(notificationId: string): Promise<void> {
    await api.patch<void>(`/notifications/${notificationId}/read`);
  }

  async markAllAsRead(): Promise<void> {
    await api.patch<void>('/notifications/read-all');
  }
}

export default new NotificationService();
