import { useState, useEffect } from 'react';
import { requestNotificationPermission, getSubscriptionStatus, ensureOneSignalSubscribed } from '@/services/oneSignalService';

export function useOneSignal() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Wait for OneSignal to be ready
    const checkReady = setInterval(() => {
      if (window.OneSignal) {
        setIsReady(true);
        clearInterval(checkReady);
        checkStatus();
      }
    }, 100);

    // Cleanup after 10 seconds
    setTimeout(() => clearInterval(checkReady), 10000);

    return () => clearInterval(checkReady);
  }, []);

  const checkStatus = async () => {
    if (!window.OneSignal) return;
    try {
      const status = await getSubscriptionStatus();
      setIsEnabled(status.hasPermission);
      setIsSubscribed(status.isSubscribed && status.hasExternalId);
    } catch (error) {
      console.error('Failed to check status:', error);
    }
  };

  const enableNotifications = async () => {
    if (!window.OneSignal) {
      console.error('OneSignal not loaded yet');
      return false;
    }

    setLoading(true);
    try {
      const granted = await requestNotificationPermission();
      if (granted) {
        await ensureOneSignalSubscribed();
      }
      await checkStatus();
      return granted;
    } catch (error) {
      console.error('Failed to enable notifications:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    isEnabled,
    isSubscribed,
    loading,
    isReady,
    enableNotifications,
  };
}
