// OneSignal is loaded via CDN in index.html
declare global {
  interface Window {
    OneSignal: any;
    OneSignalDeferred: any[];
  }
}

async function waitForOneSignal(timeoutMs = 10000) {
  const start = Date.now();
  while (!window.OneSignal && Date.now() - start < timeoutMs) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return window.OneSignal || null;
}

async function waitForSubscriptionId(timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const id = await window.OneSignal?.User?.PushSubscription?.id;
      if (id) return id;
    } catch {
      // ignore and retry
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return null;
}

export async function initOneSignal() {
  // OneSignal is already initialized via CDN script in index.html
  if (window.OneSignal) {
    console.log('✅ OneSignal loaded via CDN');
  } else {
    console.warn('⚠️ OneSignal not loaded yet');
  }
}

export async function setOneSignalUserId(userId: string) {
  try {
    // Defer until OneSignal is ready (more reliable in production)
    if (!window.OneSignalDeferred) {
      window.OneSignalDeferred = [];
    }

    window.OneSignalDeferred.push(async function (OneSignal: any) {
      await OneSignal.login(userId);
      console.log('✅ OneSignal user ID set:', userId);
    });
  } catch (error) {
    console.error('❌ Failed to set OneSignal user ID:', error);
  }
}

export async function removeOneSignalUserId() {
  try {
    if (!window.OneSignalDeferred) {
      window.OneSignalDeferred = [];
    }

    window.OneSignalDeferred.push(async function (OneSignal: any) {
      await OneSignal.logout();
      console.log('✅ OneSignal user ID removed');
    });
  } catch (error) {
    console.error('❌ Failed to remove OneSignal user ID:', error);
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const OneSignal = await waitForOneSignal();
    if (!OneSignal) {
      console.error('OneSignal not loaded');
      return false;
    }
    
    console.log('Requesting notification permission...');
    const permission = await OneSignal.Notifications.requestPermission();
    console.log('Permission result:', permission);
    
    if (permission) {
      // Also opt in to push subscription
      console.log('Opting in to push subscription...');
      await OneSignal.User.PushSubscription.optIn();
      console.log('✅ Opted in to push subscription');
    }
    
    return permission;
  } catch (error) {
    console.error('❌ Failed to request notification permission:', error);
    return false;
  }
}

export async function isNotificationEnabled(): Promise<boolean> {
  try {
    const OneSignal = await waitForOneSignal();
    if (!OneSignal) return false;
    const permission = await OneSignal.Notifications.permission;
    return permission;
  } catch (error) {
    console.error('❌ Failed to check notification permission:', error);
    return false;
  }
}

export async function isPushSubscribed(): Promise<boolean> {
  try {
    const OneSignal = await waitForOneSignal();
    if (!OneSignal) return false;
    const optedIn = await OneSignal.User.PushSubscription.optedIn;
    return optedIn;
  } catch (error) {
    console.error('❌ Failed to check push subscription:', error);
    return false;
  }
}

export async function ensureOneSignalSubscribed(): Promise<boolean> {
  try {
    const OneSignal = await waitForOneSignal();
    if (!OneSignal) return false;

    const permission = await OneSignal.Notifications.requestPermission();
    if (!permission) return false;

    await OneSignal.User.PushSubscription.optIn();
    const subId = await waitForSubscriptionId();
    return !!subId;
  } catch (error) {
    console.error('❌ Failed to ensure OneSignal subscription:', error);
    return false;
  }
}

export async function getSubscriptionStatus(): Promise<{
  hasPermission: boolean;
  isSubscribed: boolean;
  hasExternalId: boolean;
  subscriptionId: string | null;
}> {
  try {
    const OneSignal = await waitForOneSignal();
    if (!OneSignal) {
      return {
        hasPermission: false,
        isSubscribed: false,
        hasExternalId: false,
        subscriptionId: null,
      };
    }

    let permission = false;
    let optedIn = false;
    let externalId: string | null = null;
    let subscriptionId: string | null = null;

    try {
      permission = await OneSignal.Notifications.permission;
    } catch {}

    try {
      optedIn = await OneSignal.User.PushSubscription.optedIn;
    } catch {}

    try {
      externalId = await OneSignal.User.externalId;
    } catch {}

    try {
      subscriptionId = await OneSignal.User.PushSubscription.id;
    } catch {}

    return {
      hasPermission: permission,
      isSubscribed: optedIn,
      hasExternalId: !!externalId,
      subscriptionId,
    };
  } catch (error) {
    console.error('❌ Failed to get subscription status:', error);
    return {
      hasPermission: false,
      isSubscribed: false,
      hasExternalId: false,
      subscriptionId: null,
    };
  }
}
