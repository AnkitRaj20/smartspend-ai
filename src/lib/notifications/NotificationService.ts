import { 
  NotificationPayload, 
  InAppNotification, 
  NotificationPreferences,
  NotificationType,
  NOTIFICATION_TEMPLATES,
  DEFAULT_NOTIFICATION_PREFERENCES 
} from "./types";

const IN_APP_STORAGE_KEY = "in_app_notifications";
const PREFERENCES_STORAGE_KEY = "notification_preferences";
const FCM_TOKEN_KEY = "fcm_token";

type NotificationListener = (notifications: InAppNotification[]) => void;

class NotificationService {
  private static instance: NotificationService;
  private listeners: Set<NotificationListener> = new Set();
  private preferences: NotificationPreferences;
  private fcmToken: string | null = null;
  private serviceWorkerRegistration: ServiceWorkerRegistration | null = null;

  private constructor() {
    this.preferences = this.loadPreferences();
    this.fcmToken = localStorage.getItem(FCM_TOKEN_KEY);
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // ============ Preferences ============

  private loadPreferences(): NotificationPreferences {
    const stored = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (stored) {
      try {
        return { ...DEFAULT_NOTIFICATION_PREFERENCES, ...JSON.parse(stored) };
      } catch {
        return DEFAULT_NOTIFICATION_PREFERENCES;
      }
    }
    return DEFAULT_NOTIFICATION_PREFERENCES;
  }

  getPreferences(): NotificationPreferences {
    return { ...this.preferences };
  }

  updatePreferences(updates: Partial<NotificationPreferences>): void {
    this.preferences = { ...this.preferences, ...updates };
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(this.preferences));
  }

  // ============ FCM Token Management ============

  setFCMToken(token: string): void {
    this.fcmToken = token;
    localStorage.setItem(FCM_TOKEN_KEY, token);
  }

  getFCMToken(): string | null {
    return this.fcmToken;
  }

  clearFCMToken(): void {
    this.fcmToken = null;
    localStorage.removeItem(FCM_TOKEN_KEY);
  }

  setServiceWorkerRegistration(registration: ServiceWorkerRegistration): void {
    this.serviceWorkerRegistration = registration;
  }

  // ============ In-App Notifications ============

  private getInAppNotifications(): InAppNotification[] {
    const stored = localStorage.getItem(IN_APP_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return [];
      }
    }
    return [];
  }

  private saveInAppNotifications(notifications: InAppNotification[]): void {
    localStorage.setItem(IN_APP_STORAGE_KEY, JSON.stringify(notifications));
    this.notifyListeners(notifications);
  }

  getNotifications(): InAppNotification[] {
    return this.getInAppNotifications().filter(n => !n.dismissed);
  }

  getUnreadCount(): number {
    return this.getNotifications().filter(n => !n.read).length;
  }

  markAsRead(id: string): void {
    const notifications = this.getInAppNotifications();
    const updated = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    this.saveInAppNotifications(updated);
  }

  markAllAsRead(): void {
    const notifications = this.getInAppNotifications();
    const updated = notifications.map(n => ({ ...n, read: true }));
    this.saveInAppNotifications(updated);
  }

  dismissNotification(id: string): void {
    const notifications = this.getInAppNotifications();
    const updated = notifications.map(n => 
      n.id === id ? { ...n, dismissed: true } : n
    );
    this.saveInAppNotifications(updated);
  }

  clearAllNotifications(): void {
    this.saveInAppNotifications([]);
  }

  // ============ Send Notifications ============

  async notify(payload: NotificationPayload): Promise<void> {
    const template = NOTIFICATION_TEMPLATES[payload.type] || NOTIFICATION_TEMPLATES.general;
    const fullPayload: NotificationPayload = {
      ...template,
      ...payload,
      timestamp: payload.timestamp || new Date().toISOString(),
    };

    const channels = fullPayload.channels || ["in_app"];

    // In-app notification
    if (channels.includes("in_app") && this.preferences.inAppEnabled) {
      this.addInAppNotification(fullPayload);
    }

    // Push notification
    if (channels.includes("push") && this.preferences.pushEnabled) {
      await this.sendPushNotification(fullPayload);
    }
  }

  private addInAppNotification(payload: NotificationPayload): void {
    const notification: InAppNotification = {
      ...payload,
      id: payload.id || `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      read: false,
      dismissed: false,
      timestamp: payload.timestamp || new Date().toISOString(),
    };

    const notifications = this.getInAppNotifications();
    notifications.unshift(notification);
    
    // Keep only last 50 notifications
    const trimmed = notifications.slice(0, 50);
    this.saveInAppNotifications(trimmed);
  }

  private async sendPushNotification(payload: NotificationPayload): Promise<void> {
    // Check if browser notifications are supported and permitted
    if (!("Notification" in window)) {
      console.log("This browser does not support notifications");
      return;
    }

    if (Notification.permission === "granted") {
      // Use service worker if available for better reliability
      if (this.serviceWorkerRegistration) {
        await this.serviceWorkerRegistration.showNotification(payload.title, {
          body: payload.body,
          icon: payload.icon || "/favicon.ico",
          badge: "/favicon.ico",
          data: payload.data,
          tag: payload.id,
        });
      } else {
        // Fallback to regular notification
        new Notification(payload.title, {
          body: payload.body,
          icon: payload.icon || "/favicon.ico",
          data: payload.data,
          tag: payload.id,
        });
      }
    }
  }

  // ============ Convenience Methods ============

  async notifyBudgetAlert(percentUsed: number, remaining: number): Promise<void> {
    if (!this.preferences.budgetAlerts) return;
    
    await this.notify({
      type: "budget_alert",
      title: "Budget Alert",
      body: `You've used ${percentUsed.toFixed(0)}% of your budget. $${remaining.toFixed(2)} remaining.`,
      data: { percentUsed, remaining },
    });
  }

  async notifyExpenseSynced(count: number): Promise<void> {
    if (!this.preferences.syncNotifications) return;
    
    await this.notify({
      type: "expense_synced",
      title: "Expenses Synced",
      body: `${count} expense${count > 1 ? "s" : ""} synced successfully.`,
      data: { count },
    });
  }

  async notifySyncFailed(count: number, reason?: string): Promise<void> {
    if (!this.preferences.syncNotifications) return;
    
    await this.notify({
      type: "sync_failed",
      title: "Sync Failed",
      body: `${count} expense${count > 1 ? "s" : ""} failed to sync.${reason ? ` ${reason}` : ""}`,
      data: { count, reason },
    });
  }

  async notifyRecurringExpense(description: string, amount: number): Promise<void> {
    await this.notify({
      type: "recurring_expense",
      title: "Recurring Expense Added",
      body: `${description}: $${amount.toFixed(2)}`,
      data: { description, amount },
    });
  }

  async notifyGroupReminder(groupName: string, balance: number): Promise<void> {
    if (!this.preferences.groupReminders) return;
    
    await this.notify({
      type: "group_reminder",
      title: "Settlement Reminder",
      body: `You ${balance >= 0 ? "are owed" : "owe"} $${Math.abs(balance).toFixed(2)} in ${groupName}`,
      data: { groupName, balance },
    });
  }

  // ============ Listeners ============

  subscribe(listener: NotificationListener): () => void {
    this.listeners.add(listener);
    // Immediately call with current notifications
    listener(this.getNotifications());
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(notifications: InAppNotification[]): void {
    const visible = notifications.filter(n => !n.dismissed);
    this.listeners.forEach(listener => listener(visible));
  }
}

export const notificationService = NotificationService.getInstance();
