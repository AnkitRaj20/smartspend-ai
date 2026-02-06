import { useState } from 'react';
import axios from 'axios';

export function PushDebugPanel() {
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const log = (msg: string) => {
    console.log(msg);
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);
  };

  const runDiagnostics = async () => {
    setLogs([]);
    setLoading(true);
    
    try {
      // 1. Check Service Worker
      log('🔍 Checking Service Worker...');
      if (!('serviceWorker' in navigator)) {
        log('❌ Service Worker not supported');
        return;
      }
      log('✅ Service Worker supported');

      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        log('❌ Service Worker not registered');
        log('💡 Refresh the page to register SW');
        return;
      }
      log(`✅ Service Worker registered: ${reg.scope}`);

      // 2. Check Push Manager
      log('🔍 Checking Push Manager...');
      if (!('PushManager' in window)) {
        log('❌ Push notifications not supported');
        return;
      }
      log('✅ Push Manager supported');

      // 3. Check Permission
      log('🔍 Checking notification permission...');
      log(`📋 Permission: ${Notification.permission}`);
      if (Notification.permission === 'denied') {
        log('❌ Notifications blocked - Enable in browser settings');
        log('📱 Mobile: Settings > Site Settings > Notifications');
        return;
      }
      if (Notification.permission === 'default') {
        log('⚠️ Permission not requested yet');
      }

      // 4. Check Subscription
      log('🔍 Checking push subscription...');
      const subscription = await reg.pushManager.getSubscription();
      if (!subscription) {
        log('❌ Not subscribed to push notifications');
        log('💡 Go to Settings and enable push notifications');
        log('📱 Mobile: May need to "Add to Home Screen" first');
        return;
      }
      log('✅ Push subscription exists');
      log(`📍 Endpoint: ${subscription.endpoint.substring(0, 50)}...`);
      
      // Check if it's a mobile device
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        log('📱 Mobile device detected');
        log('⚠️ Note: Some mobile browsers require "Add to Home Screen"');
      }

      // 5. Check VAPID Key
      log('🔍 Checking VAPID key...');
      const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        log('❌ VITE_VAPID_PUBLIC_KEY not set');
        return;
      }
      log(`✅ VAPID key configured: ${vapidKey.substring(0, 20)}...`);

      // 6. Check API URL
      log('🔍 Checking API configuration...');
      const apiUrl = import.meta.env.VITE_API_URL;
      log(`📡 API URL: ${apiUrl}`);

      // 7. Test Backend Connection
      log('🔍 Testing backend connection...');
      const token = localStorage.getItem('accessToken');
      if (!token) {
        log('❌ Not logged in');
        return;
      }
      log('✅ Auth token found');

      // 8. Check subscription in backend
      log('🔍 Checking backend subscription...');
      try {
        const response = await axios.get(`${apiUrl}/notifications/preferences`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        log('✅ Backend connection successful');
      } catch (error: any) {
        log(`❌ Backend error: ${error.message}`);
        return;
      }

      // 9. Send test notification
      log('🔍 Sending test notification...');
      try {
        const response = await axios.post(
          `${apiUrl}/notifications/test-push`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        log('✅ Test notification sent from backend!');
        log('📱 Waiting 3 seconds...');
        
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        log('');
        log('❓ Did you receive the notification?');
        log('');
        log('If YES: ✅ Everything works!');
        log('');
        log('If NO on Android:');
        log('⚠️ Android Chrome has background restrictions');
        log('💡 SOLUTION: Install as PWA (Add to Home Screen)');
        log('1. Chrome menu → "Install app"');
        log('2. Open from home screen (not Chrome)');
        log('3. Notifications will work reliably');
        log('');
        log('OR keep Chrome open in foreground when testing');
      } catch (error: any) {
        log(`❌ Test failed: ${error.response?.data?.message || error.message}`);
        return;
      }

      log('');
      log('✅ Diagnostics complete!');
    } catch (error: any) {
      log(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testBrowserNotification = () => {
    if (Notification.permission === 'granted') {
      new Notification('🧪 Browser Test', {
        body: 'If you see this, browser notifications work!',
        icon: '/favicon.png'
      });
      log('✅ Browser notification sent');
    } else {
      log('❌ Permission not granted');
    }
  };

  const requestPermission = async () => {
    const permission = await Notification.requestPermission();
    log(`📋 Permission result: ${permission}`);
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-gray-900 text-gray-100 border-2 border-gray-700 rounded-lg shadow-xl p-4 max-h-96 overflow-hidden flex flex-col z-50">
      <h3 className="font-bold text-lg mb-2 text-white">🔧 Push Debug Panel</h3>
      
      <div className="flex gap-2 mb-3 flex-wrap">
        <button
          onClick={runDiagnostics}
          disabled={loading}
          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Running...' : '🔍 Run Diagnostics'}
        </button>
        <button
          onClick={testBrowserNotification}
          className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
        >
          🧪 Test Browser
        </button>
        <button
          onClick={requestPermission}
          className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
        >
          🔔 Request Permission
        </button>
        <button
          onClick={() => setLogs([])}
          className="px-3 py-1 bg-gray-700 text-white rounded text-sm hover:bg-gray-600"
        >
          🗑️ Clear
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-800 p-2 rounded text-xs font-mono space-y-1 min-h-[200px]">
        {logs.length === 0 ? (
          <div className="text-gray-400 text-center py-8">
            Click "Run Diagnostics" to start
          </div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="whitespace-pre-wrap break-all text-gray-100">
              {log}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
