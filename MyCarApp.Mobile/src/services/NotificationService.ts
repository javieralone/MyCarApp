import AsyncStorage from '@react-native-async-storage/async-storage';
import { Notification } from '../types';

class NotificationService {
  private readonly NOTIFICATIONS_STORAGE_KEY = 'notifications_data';

  // Get all notifications
  async getAllNotifications(): Promise<Notification[]> {
    try {
      const notificationsData = await AsyncStorage.getItem(this.NOTIFICATIONS_STORAGE_KEY);
      return notificationsData ? JSON.parse(notificationsData) : [];
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  }

  // Get unread notifications count
  async getUnreadCount(): Promise<number> {
    try {
      const notifications = await this.getAllNotifications();
      return notifications.filter(n => !n.isRead).length;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  // Add a new notification
  async addNotification(notification: Omit<Notification, 'id' | 'date' | 'isRead'>): Promise<Notification> {
    try {
      const existingNotifications = await this.getAllNotifications();
      
      const newNotification: Notification = {
        id: this.generateGuid(),
        ...notification,
        date: new Date().toISOString(),
        isRead: false,
      };

      const updatedNotifications = [newNotification, ...existingNotifications];
      await AsyncStorage.setItem(this.NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updatedNotifications));

      return newNotification;
    } catch (error) {
      console.error('Error adding notification:', error);
      throw new Error('Failed to add notification');
    }
  }

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<boolean> {
    try {
      const notifications = await this.getAllNotifications();
      const notificationIndex = notifications.findIndex(n => n.id === notificationId);
      
      if (notificationIndex === -1) {
        return false;
      }

      notifications[notificationIndex].isRead = true;
      await AsyncStorage.setItem(this.NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));

      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  }

  // Mark all notifications as read
  async markAllAsRead(): Promise<boolean> {
    try {
      const notifications = await this.getAllNotifications();
      const updatedNotifications = notifications.map(n => ({ ...n, isRead: true }));
      
      await AsyncStorage.setItem(this.NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updatedNotifications));
      return true;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
  }

  // Delete a notification
  async deleteNotification(notificationId: string): Promise<boolean> {
    try {
      const notifications = await this.getAllNotifications();
      const filteredNotifications = notifications.filter(n => n.id !== notificationId);
      
      await AsyncStorage.setItem(this.NOTIFICATIONS_STORAGE_KEY, JSON.stringify(filteredNotifications));
      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  }

  // Clear all notifications
  async clearAllNotifications(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(this.NOTIFICATIONS_STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Error clearing notifications:', error);
      return false;
    }
  }

  // Generate mock notifications for testing
  async generateMockNotifications(): Promise<void> {
    const mockNotifications: Omit<Notification, 'id' | 'date' | 'isRead'>[] = [
      {
        title: 'Oil Change Due',
        message: 'Your BMW X3 is due for an oil change. Schedule your service now.',
        type: 'reminder',
        carId: 'mock-car-1',
        carName: 'BMW X3',
      },
      {
        title: 'Tire Rotation Reminder',
        message: 'Time to rotate your tires for optimal performance and safety.',
        type: 'service',
        carId: 'mock-car-1',
        carName: 'BMW X3',
      },
      {
        title: 'Service Completed',
        message: 'Your brake pad replacement has been completed successfully.',
        type: 'info',
        carId: 'mock-car-2',
        carName: 'Audi A4',
      },
      {
        title: 'Low Tire Pressure',
        message: 'Your front left tire pressure is below recommended levels.',
        type: 'warning',
        carId: 'mock-car-1',
        carName: 'BMW X3',
      },
      {
        title: 'Annual Inspection',
        message: 'Your vehicle inspection is due in 30 days.',
        type: 'reminder',
        carId: 'mock-car-2',
        carName: 'Audi A4',
      },
    ];

    for (const notification of mockNotifications) {
      await this.addNotification(notification);
    }
  }

  // Generate exactly 2 unread notifications for testing
  async generateTwoUnreadNotifications(): Promise<void> {
    // Clear existing notifications first
    await this.clearAllNotifications();
    
    const twoUnreadNotifications: Omit<Notification, 'id' | 'date' | 'isRead'>[] = [
      {
        title: '🚗 Maintenance Reminder',
        message: 'Your BMW X3 needs an oil change. Schedule your service appointment now.',
        type: 'reminder',
        carId: 'mock-car-1',
        carName: 'BMW X3',
      },
      {
        title: '⚠️ Tire Pressure Alert',
        message: 'Your front left tire pressure is below recommended levels. Check your tires.',
        type: 'warning',
        carId: 'mock-car-1',
        carName: 'BMW X3',
      },
    ];

    for (const notification of twoUnreadNotifications) {
      await this.addNotification(notification);
    }
  }

  // Generate a unique GUID
  private generateGuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

export default new NotificationService(); 