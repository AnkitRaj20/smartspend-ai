import { useState, useEffect, useRef } from 'react';

const OFFLINE_READY_KEY = 'pwa-offline-ready-shown';
const UPDATE_DISMISSED_KEY = 'pwa-update-dismissed';
const UPDATE_CHECK_INTERVAL = 60 * 60 * 1000; // 1 hour

function isPWAInstalled(): boolean {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const isIOSStandalone = (window.navigator as any).standalone === true;
  return isStandalone || isIOSStandalone;
}

export function useServiceWorker() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const isInstalled = isPWAInstalled();
  const updateShownRef = useRef(false);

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

    const showUpdateNotification = () => {
      if (updateShownRef.current) return;
      
      const dismissed = sessionStorage.getItem(UPDATE_DISMISSED_KEY);
      if (dismissed) {
        console.log('[PWA] Update already dismissed this session');
        return;
      }

      console.log('[PWA] Showing update notification');
      setNeedRefresh(true);
      updateShownRef.current = true;
    };

    navigator.serviceWorker.ready
      .then((reg) => {
        console.log('[PWA] Service Worker ready');
        setRegistration(reg);

        const hasShownOfflineReady = localStorage.getItem(OFFLINE_READY_KEY);
        if (!hasShownOfflineReady) {
          console.log('[PWA] Showing offline ready notification');
          setOfflineReady(true);
          localStorage.setItem(OFFLINE_READY_KEY, 'true');
        }

        if (reg.waiting && navigator.serviceWorker.controller) {
          showUpdateNotification();
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          console.log('[PWA] Update found');
          
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                showUpdateNotification();
              }
            });
          }
        });

        updateCheckInterval = setInterval(() => {
          reg.update().catch(err => console.error('[PWA] Update check failed:', err));
        }, UPDATE_CHECK_INTERVAL);
      })
      .catch(err => {
        console.error('[PWA] Service Worker ready error:', err);
      });

    const handleControllerChange = () => {
      if (isRefreshing) return;
      isRefreshing = true;
      console.log('[PWA] Controller changed - reloading');
      sessionStorage.removeItem(UPDATE_DISMISSED_KEY);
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

    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    setNeedRefresh(false);
  };

  const closeNotification = () => {
    console.log('[PWA] Notification dismissed');
    setNeedRefresh(false);
    setOfflineReady(false);
    sessionStorage.setItem(UPDATE_DISMISSED_KEY, 'true');
  };

  return {
    needRefresh: needRefresh && isInstalled,
    offlineReady: offlineReady && isInstalled,
    updateApp,
    closeNotification,
    isInstalled,
  };
}
