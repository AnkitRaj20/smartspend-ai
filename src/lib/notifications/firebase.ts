import { supabase } from "@/integrations/supabase/client";
import { notificationService } from "./NotificationService";

// Firebase config from environment
const FIREBASE_CONFIG = {
  vapidKey: "", // Will be set from edge function response
};

let messagingInstance: any = null;

export const initializeFirebaseMessaging = async (): Promise<boolean> => {
  try {
    // Check if service worker is supported
    if (!("serviceWorker" in navigator)) {
      console.log("Service workers are not supported");
      return false;
    }

    // Check if push messaging is supported
    if (!("PushManager" in window)) {
      console.log("Push messaging is not supported");
      return false;
    }

    // Request notification permission
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.log("Notification permission denied");
      return false;
    }

    // Register service worker for push notifications
    const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    notificationService.setServiceWorkerRegistration(registration);
    console.log("Service Worker registered:", registration);

    // For now, we use the native Notification API
    // Full FCM integration would require the Firebase SDK
    console.log("Push notifications enabled");

    return true;
  } catch (error) {
    console.error("Failed to initialize Firebase messaging:", error);
    return false;
  }
};

export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!("Notification" in window)) {
    console.log("This browser does not support notifications");
    return "denied";
  }

  const permission = await Notification.requestPermission();
  return permission;
};

export const getNotificationPermission = (): NotificationPermission => {
  if (!("Notification" in window)) {
    return "denied";
  }
  return Notification.permission;
};

// Register FCM token with backend
export const registerFCMToken = async (userId: string, token: string): Promise<boolean> => {
  try {
    const { error } = await supabase.functions.invoke("push-notifications", {
      body: { 
        action: "register",
        userId,
        token,
        platform: detectPlatform(),
      },
    });

    if (error) throw error;
    
    notificationService.setFCMToken(token);
    return true;
  } catch (error) {
    console.error("Failed to register FCM token:", error);
    return false;
  }
};

// Unregister FCM token
export const unregisterFCMToken = async (userId: string): Promise<boolean> => {
  const token = notificationService.getFCMToken();
  if (!token) return true;

  try {
    const { error } = await supabase.functions.invoke("push-notifications", {
      body: { 
        action: "unregister",
        userId,
        token,
      },
    });

    if (error) throw error;
    
    notificationService.clearFCMToken();
    return true;
  } catch (error) {
    console.error("Failed to unregister FCM token:", error);
    return false;
  }
};

// Register web push subscription with backend
export const registerPushSubscription = async (subscription: PushSubscription): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  try {
    await supabase.functions.invoke("push-notifications", {
      body: {
        action: "register-web-push",
        userId: user.id,
        subscription: subscription.toJSON(),
        platform: "web",
      },
    });
  } catch (error) {
    console.error("Failed to register push subscription:", error);
  }
};

// Helper to detect platform
const detectPlatform = (): string => {
  const userAgent = navigator.userAgent.toLowerCase();
  if (/android/.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/.test(userAgent)) return "ios";
  return "web";
};
