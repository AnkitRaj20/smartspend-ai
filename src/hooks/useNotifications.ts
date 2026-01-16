import { useState, useEffect, useCallback } from "react";
import { 
  notificationService, 
  InAppNotification, 
  NotificationPreferences,
  requestNotificationPermission,
  getNotificationPermission
} from "@/lib/notifications";

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    notificationService.getPreferences()
  );
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(
    getNotificationPermission()
  );

  useEffect(() => {
    // Subscribe to notification changes
    const unsubscribe = notificationService.subscribe((notifs) => {
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.read).length);
    });

    return unsubscribe;
  }, []);

  const markAsRead = useCallback((id: string) => {
    notificationService.markAsRead(id);
  }, []);

  const markAllAsRead = useCallback(() => {
    notificationService.markAllAsRead();
  }, []);

  const dismiss = useCallback((id: string) => {
    notificationService.dismissNotification(id);
  }, []);

  const clearAll = useCallback(() => {
    notificationService.clearAllNotifications();
  }, []);

  const updatePreferences = useCallback((updates: Partial<NotificationPreferences>) => {
    notificationService.updatePreferences(updates);
    setPreferences(notificationService.getPreferences());
  }, []);

  const requestPushPermission = useCallback(async () => {
    const permission = await requestNotificationPermission();
    setPushPermission(permission);
    return permission;
  }, []);

  return {
    notifications,
    unreadCount,
    preferences,
    pushPermission,
    markAsRead,
    markAllAsRead,
    dismiss,
    clearAll,
    updatePreferences,
    requestPushPermission,
  };
};
