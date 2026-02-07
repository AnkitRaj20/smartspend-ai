import { useState } from 'react';

export function OneSignalProductionDebug() {
  const [logs, setLogs] = useState<string[]>([]);
  const [testing, setTesting] = useState(false);

  const runDiagnostics = async () => {
    const newLogs: string[] = [];
    setTesting(true);

    // 1. Check environment
    newLogs.push('=== ENVIRONMENT ===');
    newLogs.push(`API URL: ${import.meta.env.VITE_API_URL}`);
    newLogs.push(`OneSignal App ID: ${import.meta.env.VITE_ONESIGNAL_APP_ID}`);
    newLogs.push(`Current URL: ${window.location.href}`);
    newLogs.push(`Protocol: ${window.location.protocol}`);
    newLogs.push(`Host: ${window.location.host}`);

    // 2. Check Service Worker
    newLogs.push('\n=== SERVICE WORKER ===');
    if (!('serviceWorker' in navigator)) {
      newLogs.push('❌ Service Worker not supported');
    } else {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (!reg) {
          newLogs.push('❌ Service Worker not registered');
        } else {
          newLogs.push(`✅ Service Worker registered: ${reg.scope}`);
          newLogs.push(`SW script: ${reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || 'unknown'}`);
        }
      } catch (error: any) {
        newLogs.push(`❌ Service Worker check failed: ${error.message}`);
      }
    }

    // 3. Check OneSignal
    newLogs.push('\n=== ONESIGNAL ===');
    if (window.OneSignal) {
      newLogs.push('✅ OneSignal loaded');
      
      try {
        const permission = await window.OneSignal.Notifications.permission;
        newLogs.push(`Permission: ${permission ? '✅ Granted' : '❌ Denied'}`);
        
        let userId: string | null = null;
        try {
          userId = await window.OneSignal.User.PushSubscription.id;
        } catch {}
        newLogs.push(`Subscription ID: ${userId ? '✅ ' + userId.substring(0, 20) + '...' : '❌ Not subscribed'}`);
        
        let optedIn = false;
        try {
          optedIn = await window.OneSignal.User.PushSubscription.optedIn;
        } catch {}
        newLogs.push(`Opted In: ${optedIn ? '✅ Yes' : '❌ No'}`);
        
        let externalId: string | null = null;
        try {
          externalId = await window.OneSignal.User.externalId;
        } catch {}
        newLogs.push(`External User ID: ${externalId || '❌ Not set'}`);
      } catch (error: any) {
        newLogs.push(`❌ Error: ${error.message}`);
      }
    } else {
      newLogs.push('❌ OneSignal NOT loaded');
    }

    // 4. Check backend connection
    newLogs.push('\n=== BACKEND ===');
    const token = localStorage.getItem('accessToken');
    if (!token) {
      newLogs.push('❌ Not logged in');
    } else {
      newLogs.push('✅ Auth token found');
      
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/notifications/test-push`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          newLogs.push('✅ Test notification sent from backend');
          newLogs.push('📱 Check if notification appeared!');
        } else {
          const error = await response.json();
          newLogs.push(`❌ Backend error: ${error.message || response.statusText}`);
        }
      } catch (error: any) {
        newLogs.push(`❌ Failed to reach backend: ${error.message}`);
      }
    }

    setLogs(newLogs);
    setTesting(false);
  };

  return (
    <div className="fixed top-4 right-4 bg-gray-900 text-white p-4 rounded-lg text-xs font-mono max-w-md z-50 max-h-96 overflow-y-auto">
      <div className="font-bold mb-2 flex items-center justify-between">
        <span>🔧 Production Debug</span>
        <button
          onClick={() => setLogs([])}
          className="text-red-400 hover:text-red-300"
        >
          Clear
        </button>
      </div>
      
      <button
        onClick={runDiagnostics}
        disabled={testing}
        className="w-full mb-3 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50"
      >
        {testing ? 'Testing...' : '▶ Run Diagnostics'}
      </button>

      <div className="space-y-1">
        {logs.map((log, i) => (
          <div key={i} className="whitespace-pre-wrap break-all">
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}
