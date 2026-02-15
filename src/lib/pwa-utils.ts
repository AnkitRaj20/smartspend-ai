/**
 * PWA Utility Functions
 * Helpers for managing PWA state and debugging
 */

const PWA_KEYS = {
  OFFLINE_READY: 'pwa-offline-ready-shown',
  LAST_SW_VERSION: 'pwa-last-sw-version',
  LAST_UPDATE_SHOWN: 'pwa-last-update-shown',
};

/**
 * Clear all PWA tracking data
 * Use this to reset update notification state
 */
export function clearPWAData() {
  Object.values(PWA_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
  sessionStorage.removeItem('pwa-session-id');
  console.log('✅ PWA tracking data cleared - refresh to apply');
}

/**
 * Get current PWA state for debugging
 */
export function getPWAState() {
  const state = {
    offlineReadyShown: localStorage.getItem(PWA_KEYS.OFFLINE_READY),
    lastSWVersion: localStorage.getItem(PWA_KEYS.LAST_SW_VERSION),
    lastUpdateShown: localStorage.getItem(PWA_KEYS.LAST_UPDATE_SHOWN),
    sessionId: sessionStorage.getItem('pwa-session-id'),
    isInstalled: window.matchMedia('(display-mode: standalone)').matches,
    isIOSStandalone: (window.navigator as any).standalone === true,
    hasSW: 'serviceWorker' in navigator,
  };
  
  console.table(state);
  return state;
}

/**
 * Force service worker update check
 */
export async function forceUpdateCheck() {
  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      console.log('🔄 Forcing service worker update check...');
      await registration.update();
      
      // Check result
      setTimeout(() => {
        if (registration.waiting) {
          console.log('✅ Update available! Refresh to see notification.');
        } else {
          console.log('✅ No updates available. You have the latest version.');
        }
      }, 1000);
      return true;
    }
  }
  console.log('❌ Service worker not available');
  return false;
}

/**
 * Unregister all service workers (for debugging)
 */
export async function unregisterAllServiceWorkers() {
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    for (const registration of registrations) {
      await registration.unregister();
      console.log('❌ Service worker unregistered');
    }
    clearPWAData();
    console.log('✅ All service workers removed. Refresh the page.');
    return true;
  }
  return false;
}

/**
 * Quick reset - clear data and refresh
 */
export function quickReset() {
  console.log('🔄 Resetting PWA state...');
  clearPWAData();
  setTimeout(() => {
    window.location.reload();
  }, 100);
}

// Add to window for debugging in console
if (typeof window !== 'undefined') {
  (window as any).pwaDebug = {
    state: getPWAState,
    clearData: clearPWAData,
    forceUpdate: forceUpdateCheck,
    unregisterAll: unregisterAllServiceWorkers,
    reset: quickReset,
    help: () => {
      console.log(`
🔧 PWA Debug Commands:

  pwaDebug.state()         - Show current PWA state
  pwaDebug.clearData()     - Clear update tracking data
  pwaDebug.forceUpdate()   - Check for updates now
  pwaDebug.reset()         - Clear data and refresh
  pwaDebug.unregisterAll() - Remove all service workers
  pwaDebug.help()          - Show this help

💡 If you keep seeing update notifications:
   1. Run: pwaDebug.reset()
   2. Wait for page reload
   3. Should be fixed!
      `);
    }
  };
  
  console.log('🔧 PWA Debug tools loaded. Type "pwaDebug.help()" for commands.');
}
