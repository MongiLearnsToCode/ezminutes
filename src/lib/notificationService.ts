// src/lib/notificationService.ts
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

// In a real application, this would be stored in a database
// For now, we'll use an in-memory store
class NotificationStore {
  private notifications: Map<string, Notification[]> = new Map();
  
  addNotification(userId: string, notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) {
    const userNotifications = this.notifications.get(userId) || [];
    
    const newNotification: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      ...notification,
      timestamp: new Date(),
      read: false
    };
    
    userNotifications.push(newNotification);
    this.notifications.set(userId, userNotifications);
    
    // Keep only the last 50 notifications per user
    if (userNotifications.length > 50) {
      this.notifications.set(userId, userNotifications.slice(-50));
    }
    
    return newNotification;
  }
  
  getNotifications(userId: string, limit: number = 10): Notification[] {
    const userNotifications = this.notifications.get(userId) || [];
    return userNotifications
      .slice(-limit)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
  
  markAsRead(userId: string, notificationId: string): boolean {
    const userNotifications = this.notifications.get(userId) || [];
    const notification = userNotifications.find(n => n.id === notificationId);
    
    if (notification) {
      notification.read = true;
      return true;
    }
    
    return false;
  }
  
  markAllAsRead(userId: string): number {
    const userNotifications = this.notifications.get(userId) || [];
    const unreadCount = userNotifications.filter(n => !n.read).length;
    
    userNotifications.forEach(n => {
      n.read = true;
    });
    
    return unreadCount;
  }
  
  getUnreadCount(userId: string): number {
    const userNotifications = this.notifications.get(userId) || [];
    return userNotifications.filter(n => !n.read).length;
  }
}

const notificationStore = new NotificationStore();

/**
 * Adds a notification for a user
 * @param userId - User ID
 * @param type - Notification type
 * @param title - Notification title
 * @param message - Notification message
 * @returns The created notification
 */
export function addNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string
): Notification {
  return notificationStore.addNotification(userId, { type, title, message });
}

/**
 * Gets notifications for a user
 * @param userId - User ID
 * @param limit - Maximum number of notifications to return
 * @returns Array of notifications
 */
export function getNotifications(userId: string, limit: number = 10): Notification[] {
  return notificationStore.getNotifications(userId, limit);
}

/**
 * Marks a notification as read
 * @param userId - User ID
 * @param notificationId - Notification ID
 * @returns Boolean indicating success
 */
export function markNotificationAsRead(userId: string, notificationId: string): boolean {
  return notificationStore.markAsRead(userId, notificationId);
}

/**
 * Marks all notifications as read for a user
 * @param userId - User ID
 * @returns Number of notifications marked as read
 */
export function markAllNotificationsAsRead(userId: string): number {
  return notificationStore.markAllAsRead(userId);
}

/**
 * Gets the count of unread notifications for a user
 * @param userId - User ID
 * @returns Number of unread notifications
 */
export function getUnreadNotificationCount(userId: string): number {
  return notificationStore.getUnreadCount(userId);
}

/**
 * Shows a success notification
 * @param userId - User ID
 * @param title - Notification title
 * @param message - Notification message
 * @returns The created notification
 */
export function showSuccessNotification(
  userId: string,
  title: string,
  message: string
): Notification {
  return addNotification(userId, 'success', title, message);
}

/**
 * Shows an error notification
 * @param userId - User ID
 * @param title - Notification title
 * @param message - Notification message
 * @returns The created notification
 */
export function showErrorNotification(
  userId: string,
  title: string,
  message: string
): Notification {
  return addNotification(userId, 'error', title, message);
}

/**
 * Shows a warning notification
 * @param userId - User ID
 * @param title - Notification title
 * @param message - Notification message
 * @returns The created notification
 */
export function showWarningNotification(
  userId: string,
  title: string,
  message: string
): Notification {
  return addNotification(userId, 'warning', title, message);
}

/**
 * Shows an info notification
 * @param userId - User ID
 * @param title - Notification title
 * @param message - Notification message
 * @returns The created notification
 */
export function showInfoNotification(
  userId: string,
  title: string,
  message: string
): Notification {
  return addNotification(userId, 'info', title, message);
}