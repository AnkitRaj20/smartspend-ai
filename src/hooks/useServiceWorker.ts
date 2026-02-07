import { useState, useEffect, useRef } from 'react';

const OFFLINE_READY_KEY = 'pwa-offline-ready-shown';
const LAST_SW_VERSION_KEY = 'pwa-last-sw-version';
const LAST_UPDATE_SHOWN_KEY = 'pwa-last-update-shown';
const SESSION_ID_KEY = 'pwa-session-id';
const UPDATE_CHECK_INTERVAL = 2 * 60 * 60 * 1000; // 2 hours
const UPDATE_COOLDOWN = 5 * 60 * 1000; // 5 minutes cooldown

// Check if the app is installed as a PWA
function isPWAInstalled(): boolean {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const isIOSStandalone = (window.navigator as any).standalone === true;
  
  return isStandalone || isIOSStandalone;
}

// Get or create session ID
function getSessionId(): string {
  let sessionId = sessionStorage.getItem(SESSION_ID_KEY);
  if (!sessionId) {
    sessionId = Date.now().toString();
    sessionStorage.setItem(SESSION_ID_KEY, sessionId);
  }
  return sessionId;
}

// Get service worker version hash
function getSWVersion(sw: ServiceWorker | null): string {
  if (!sw) return '';
  // Use both scriptURL and the timestamp when it was installed
  return `${sw.scriptURL.split('?')[0]}`;
}

export function useServiceWorker() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const isInstalled = isPWAInstalled();
  const hasCheckedThisSession = useRef(false);
  const sessionId = useRef(getSessionId());

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      console.log('[PWA] Service Worker not supported');
      return;
    }

    // Only process updates if app is installed
    if (!isInstalled) {
      console.log('[PWA] Not installed - skipping update checks');
      return;
    }

    let updateCheckInterval: NodeJS.Timeout;
    let isRefreshing = false;

    const checkForUpdate = (reg: ServiceWorkerRegistration, source: string) => {
      if (hasCheckedThisSession.current) {
        console.log('[PWA] Already checked this session, skipping');
        return;
      }

      const activeSW = reg.active;
      const waitingSW = reg.waiting;

      if (!waitingSW || !activeSW) {
        console.log('[PWA] No update waiting');
        return;
      }

      const activeVersion = getSWVersion(activeSW);
      const waitingVersion = getSWVersion(waitingSW);
      const storedVersion = localStorage.getItem(LAST_SW_VERSION_KEY);

      console.log('[PWA] Versions:', { active: activeVersion, waiting: waitingVersion, stored: storedVersion });

      // Only show update if waiting version is truly different
      if (waitingVersion === storedVersion) {
        console.log('[PWA] Waiting SW is same as stored, no update needed');
        return;
      }

      if (waitingVersion === activeVersion) {
        console.log('[PWA] Waiting SW is same as active, updating stored version');
        localStorage.setItem(LAST_SW_VERSION_KEY, activeVersion);
        return;
      }

      // Check cooldown
      const lastUpdateShown = localStorage.getItem(LAST_UPDATE_SHOWN_KEY);
      const now = Date.now();
      
      if (lastUpdateShown && (now - parseInt(lastUpdateShown)) < UPDATE_COOLDOWN) {
        const remaining = Math.ceil((UPDATE_COOLDOWN - (now - parseInt(lastUpdateShown))) / 1000);
        console.log(`[PWA] Update notification in cooldown (${remaining}s remaining)`);
        return;
      }

      console.log(`[PWA] New version detected (${source}), showing update notification`);
      setNeedRefresh(true);
      hasCheckedThisSession.current = true;
      localStorage.setItem(LAST_UPDATE_SHOWN_KEY, now.toString());
    };

    navigator.serviceWorker.ready
      .then((reg) => {
        console.log('[PWA] Service Worker ready');
        setRegistration(reg);

        // Show offline ready notification once
        const hasShownOfflineReady = localStorage.getItem(OFFLINE_READY_KEY);
        if (!hasShownOfflineReady) {
          console.log('[PWA] Showing offline ready notification');
          setOfflineReady(true);
          localStorage.setItem(OFFLINE_READY_KEY, 'true');
        }

        // Track current service worker version
        const currentSWVersion = getSWVersion(reg.active);
        const storedVersion = localStorage.getItem(LAST_SW_VERSION_KEY);
        
        if (!storedVersion) {
          console.log('[PWA] First time - storing SW version:', currentSWVersion);
          localStorage.setItem(LAST_SW_VERSION_KEY, currentSWVersion);
        } else if (currentSWVersion && storedVersion !== currentSWVersion) {
          console.log('[PWA] SW version changed, updating stored version');
          localStorage.setItem(LAST_SW_VERSION_KEY, currentSWVersion);
        }

        // Check for waiting worker on load (only if different)
        checkForUpdate(reg, 'on-load');

        // Listen for new service worker installing
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          console.log('[PWA] Update found - new SW installing');
          
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              console.log('[PWA] New SW state:', newWorker.state);
              
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // Small delay to ensure state is stable
                setTimeout(() => {
                  checkForUpdate(reg, 'updatefound');
                }, 1000);
              }
            });
          }
        });

        // Periodic update checks (less frequent)
        updateCheckInterval = setInterval(() => {
          console.log('[PWA] Periodic update check...');
          reg.update().catch(err => console.error('[PWA] Update check failed:', err));
        }, UPDATE_CHECK_INTERVAL);
      })
      .catch(err => {
        console.error('[PWA] Service Worker ready error:', err);
      });

    // Handle controller change (new SW activated)
    const handleControllerChange = () => {
      if (isRefreshing) return;
      isRefreshing = true;
      console.log('[PWA] Controller changed - reloading');
      
      // Clear session flag so next load can check
      sessionStorage.removeItem(SESSION_ID_KEY);
      
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    return () => {
      if (updateCheckInterval) {
        clearInterval(updateCheckInterval);
      }
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, [isInstalled]);

  const updateApp = async () => {
    console.log('[PWA] User clicked update');
    
    if (!registration?.waiting) {
      console.log('[PWA] No waiting service worker');
      return;
    }

    // Update stored version before reloading
    const waitingSWVersion = getSWVersion(registration.waiting);
    console.log('[PWA] Updating to version:', waitingSWVersion);
    localStorage.setItem(LAST_SW_VERSION_KEY, waitingSWVersion);
    
    // Tell the waiting service worker to skip waiting
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    
    setNeedRefresh(false);
  };

  const closeNotification = () => {
    console.log('[PWA] Update notification dismissed');
    setNeedRefresh(false);
    setOfflineReady(false);
    // Mark as checked so it doesn't show again this session
    hasCheckedThisSession.current = true;
  };

  return {
    needRefresh: needRefresh && isInstalled,
    offlineReady: offlineReady && isInstalled,
    updateApp,
    closeNotification,
    isInstalled,
  };
}
