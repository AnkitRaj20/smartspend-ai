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
    if (!window.OneSignal) {
      console.warn('OneSignal not ready, skipping user ID set');
      return;
    }
    await window.OneSignal.login(userId);
    console.log('✅ OneSignal user ID set:', userId);
  } catch (error) {
    console.error('❌ Failed to set OneSignal user ID:', error);
  }
}

export async function removeOneSignalUserId() {
  try {
    if (!window.OneSignal) return;
    await window.OneSignal.logout();
    console.log('✅ OneSignal user ID removed');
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
