import { DataSource } from 'apollo-datasource';
import { Notification } from '../models/types';
import { notifications } from '../db/mockData';
import { generateId } from '../db/mockData';

export class NotificationDataSource extends DataSource {
  private notifications: Notification[];

  constructor() {
    super();
    this.notifications = notifications;
  }

  // Find notification by ID
  getNotificationById(id: string): Notification | null {
    return this.notifications.find(notification => notification.id === id) || null;
  }

  // Get all notifications for a user
  getNotificationsForUser(userId: string): Notification[] {
    return this.notifications.filter(notification => notification.userId === userId);
  }

  // Get new notifications for polling (fallback for real-time)
  getNewNotificationsForUser(userId: string, afterId?: string): Notification[] {
    let userNotifications = this.notifications.filter(notification => 
      notification.userId === userId
    );
    
    if (afterId) {
      // Only get notifications newer than the given ID
      userNotifications = userNotifications.filter(notification => 
        notification.id > afterId
      );
    }
    
    // Return newest first, limit to 20 to avoid huge responses
    return userNotifications
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 20);
  }

  // Create a new notification
  async createNotification(data: Partial<Notification>): Promise<Notification> {
    const newNotification: Notification = {
      id: generateId('n'),
      userId: data.userId!,
      recognitionId: data.recognitionId!,
      read: data.read || false,
      deliveredAt: data.deliveredAt,
      createdAt: new Date()
    };

    this.notifications.push(newNotification);
    return newNotification;
  }

  // Mark a specific notification as read
  async markNotificationRead(id: string): Promise<Notification> {
    const notificationIndex = this.notifications.findIndex(notification => notification.id === id);
    
    if (notificationIndex === -1) {
      throw new Error(`Notification with ID ${id} not found`);
    }

    const updatedNotification = {
      ...this.notifications[notificationIndex],
      read: true,
      deliveredAt: this.notifications[notificationIndex].deliveredAt || new Date()
    };

    this.notifications[notificationIndex] = updatedNotification;
    return updatedNotification;
  }

  // Mark all notifications as read for a user
  async markAllNotificationsRead(userId: string): Promise<boolean> {
    let hasUpdates = false;
    
    this.notifications = this.notifications.map(notification => {
      if (notification.userId === userId && !notification.read) {
        hasUpdates = true;
        return {
          ...notification,
          read: true,
          deliveredAt: notification.deliveredAt || new Date()
        };
      }
      return notification;
    });

    return hasUpdates;
  }

  // Delete a notification
  async deleteNotification(id: string): Promise<boolean> {
    const originalCount = this.notifications.length;
    this.notifications = this.notifications.filter(notification => notification.id !== id);
    return this.notifications.length < originalCount;
  }
}