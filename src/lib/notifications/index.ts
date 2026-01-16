// Main exports for the notification system
export { notificationService } from "./NotificationService";
export { 
  initializeFirebaseMessaging, 
  requestNotificationPermission,
  getNotificationPermission,
  registerFCMToken,
  unregisterFCMToken 
} from "./firebase";
export type { 
  NotificationPayload, 
  InAppNotification, 
  NotificationPreferences,
  NotificationType,
  NotificationChannel,
  NotificationPriority,
  NotificationAction 
} from "./types";
export { 
  DEFAULT_NOTIFICATION_PREFERENCES,
  NOTIFICATION_TEMPLATES 
} from "./types";
