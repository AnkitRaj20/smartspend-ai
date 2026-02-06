// OneSignal is loaded via CDN in index.html
declare global {
  interface Window {
    OneSignal: any;
    OneSignalDeferred: any[];
  }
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
    if (!window.OneSignal) {
      console.error('OneSignal not loaded');
      return false;
    }
    
    console.log('Requesting notification permission...');
    const permission = await window.OneSignal.Notifications.requestPermission();
    console.log('Permission result:', permission);
    
    if (permission) {
      // Also opt in to push subscription
      console.log('Opting in to push subscription...');
      await window.OneSignal.User.PushSubscription.optIn();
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
    if (!window.OneSignal) return false;
    const permission = await window.OneSignal.Notifications.permission;
    return permission;
  } catch (error) {
    console.error('❌ Failed to check notification permission:', error);
    return false;
  }
}

export async function isPushSubscribed(): Promise<boolean> {
  try {
    if (!window.OneSignal) return false;
    const optedIn = await window.OneSignal.User.PushSubscription.optedIn;
    return optedIn;
  } catch (error) {
    console.error('❌ Failed to check push subscription:', error);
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
    if (!window.OneSignal) {
      return {
        hasPermission: false,
        isSubscribed: false,
        hasExternalId: false,
        subscriptionId: null,
      };
    }

    const permission = await window.OneSignal.Notifications.permission;
    const optedIn = await window.OneSignal.User.PushSubscription.optedIn;
    const externalId = await window.OneSignal.User.externalId;
    const subscriptionId = await window.OneSignal.User.PushSubscription.id;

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
