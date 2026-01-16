// Notification types and interfaces

export type NotificationType = 
  | "budget_alert"
  | "expense_synced"
  | "sync_failed"
  | "weekly_summary"
  | "monthly_report"
  | "group_reminder"
  | "recurring_expense"
  | "welcome"
  | "general";

export type NotificationChannel = "push" | "in_app" | "email";

export type NotificationPriority = "low" | "normal" | "high" | "urgent";

export interface NotificationPayload {
  id?: string;
  type: NotificationType;
  title: string;
  body: string;
  icon?: string;
  image?: string;
  data?: Record<string, any>;
  priority?: NotificationPriority;
  channels?: NotificationChannel[];
  actions?: NotificationAction[];
  timestamp?: string;
}

export interface NotificationAction {
  id: string;
  label: string;
  url?: string;
  action?: string;
}

export interface InAppNotification extends NotificationPayload {
  id: string;
  read: boolean;
  timestamp: string;
  dismissed: boolean;
}

export interface NotificationPreferences {
  pushEnabled: boolean;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  budgetAlerts: boolean;
  weeklySummary: boolean;
  monthlyReport: boolean;
  groupReminders: boolean;
  syncNotifications: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  pushEnabled: true,
  inAppEnabled: true,
  emailEnabled: true,
  budgetAlerts: true,
  weeklySummary: true,
  monthlyReport: true,
  groupReminders: true,
  syncNotifications: true,
};

// Notification templates for different types
export const NOTIFICATION_TEMPLATES: Record<NotificationType, Partial<NotificationPayload>> = {
  budget_alert: {
    icon: "🚨",
    priority: "high",
    channels: ["push", "in_app"],
  },
  expense_synced: {
    icon: "✅",
    priority: "low",
    channels: ["in_app"],
  },
  sync_failed: {
    icon: "⚠️",
    priority: "high",
    channels: ["push", "in_app"],
  },
  weekly_summary: {
    icon: "📊",
    priority: "normal",
    channels: ["push", "in_app", "email"],
  },
  monthly_report: {
    icon: "📈",
    priority: "normal",
    channels: ["push", "in_app", "email"],
  },
  group_reminder: {
    icon: "👥",
    priority: "normal",
    channels: ["push", "in_app"],
  },
  recurring_expense: {
    icon: "🔄",
    priority: "normal",
    channels: ["in_app"],
  },
  welcome: {
    icon: "👋",
    priority: "normal",
    channels: ["push", "in_app"],
  },
  general: {
    icon: "📣",
    priority: "normal",
    channels: ["in_app"],
  },
};
