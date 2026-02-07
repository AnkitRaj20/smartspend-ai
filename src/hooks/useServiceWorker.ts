import { useState, useEffect } from 'react';

const OFFLINE_READY_KEY = 'pwa-offline-ready-shown';
const INITIAL_LOAD_KEY = 'pwa-initial-load';
const UPDATE_CHECK_INTERVAL = 2 * 60 * 60 * 1000; // 2 hours

// Check if the app is installed as a PWA
function isPWAInstalled(): boolean {
  // Check if running in standalone mode (PWA installed)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const isIOSStandalone = (window.navigator as any).standalone === true;
  
  return isStandalone || isIOSStandalone;
}

export function useServiceWorker() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const isInstalled = isPWAInstalled();

  useEffect(() => {
    // Check if service worker is supported
    if (!('serviceWorker' in navigator)) {
      console.log('Service Worker not supported');
      return;
    }

    // Mark initial load to prevent false notifications
    const isInitialLoad = !localStorage.getItem(INITIAL_LOAD_KEY);
    if (isInitialLoad) {
      localStorage.setItem(INITIAL_LOAD_KEY, Date.now().toString());
      console.log('Initial load - update checks will start after this session');
      return; // Skip all notifications on very first load
    }

    let updateCheckInterval: NodeJS.Timeout;

    // Wait for service worker to be ready
    navigator.serviceWorker.ready
      .then((reg) => {
        console.log('Service Worker ready');
        setRegistration(reg);

        // Show offline ready notification once (only if installed)
        const hasShownOfflineReady = localStorage.getItem(OFFLINE_READY_KEY);
        if (!hasShownOfflineReady && isInstalled) {
          setOfflineReady(true);
          localStorage.setItem(OFFLINE_READY_KEY, 'true');
        }

        // Check for updates periodically if app is installed
        if (isInstalled) {
          updateCheckInterval = setInterval(() => {
            console.log('Periodic update check...');
            reg.update().catch(err => console.error('Update check failed:', err));
          }, UPDATE_CHECK_INTERVAL);
        }

        // Check if there's an update waiting
        if (reg.waiting && isInstalled) {
          console.log('Update found on load');
          setNeedRefresh(true);
        }

        // Listen for new service worker installing
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          console.log('New service worker installing');
          
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              console.log('New SW state:', newWorker.state);
              
              // When the new service worker is installed and waiting
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller && isInstalled) {
                console.log('New version available!');
                setNeedRefresh(true);
              }
            });
          }
        });
      })
      .catch(err => {
        console.error('Service Worker ready error:', err);
      });

    // Listen for controlling service worker change
    const handleControllerChange = () => {
      console.log('Controller changed - reloading');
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
    console.log('User clicked update');
    
    if (!registration?.waiting) {
      console.log('No waiting service worker, reloading anyway');
      window.location.reload();
      return;
    }

    // Tell the waiting service worker to skip waiting and become active
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    
    // The controllerchange event will trigger reload
    setNeedRefresh(false);
  };

  const closeNotification = () => {
    console.log('Notification dismissed');
    setNeedRefresh(false);
    setOfflineReady(false);
  };

  // Only show notifications if app is installed
  const shouldShowUpdateNotification = needRefresh && isInstalled;
  const shouldShowOfflineNotification = offlineReady && isInstalled;

  return {
    needRefresh: shouldShowUpdateNotification,
    offlineReady: shouldShowOfflineNotification,
    updateApp,
    closeNotification,
    isInstalled,
  };
}
