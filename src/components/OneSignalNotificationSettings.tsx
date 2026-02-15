import { useOneSignal } from '@/hooks/useOneSignal';
import { ensureOneSignalSubscribed, getSubscriptionStatus } from '@/services/oneSignalService';
import { Bell, BellOff, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export function OneSignalNotificationSettings() {
  const { isEnabled, isSubscribed, loading, isReady, enableNotifications } = useOneSignal();
  const [repairing, setRepairing] = useState(false);

  const repairSubscription = async () => {
    setRepairing(true);
    try {
      await ensureOneSignalSubscribed();
      await getSubscriptionStatus();
      window.location.reload();
    } finally {
      setRepairing(false);
    }
  };

  if (!isReady) {
    return (
      <div className="space-y-4 p-4 border rounded-lg">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          <div>
            <h3 className="text-lg font-semibold">Push Notifications</h3>
            <p className="text-sm text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 border rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isSubscribed ? (
            <CheckCircle className="h-5 w-5 text-green-600" />
          ) : isEnabled ? (
            <AlertCircle className="h-5 w-5 text-yellow-600" />
          ) : (
            <BellOff className="h-5 w-5 text-gray-400" />
          )}
          <div>
            <h3 className="text-lg font-semibold">Push Notifications</h3>
            <p className="text-sm text-gray-600">
              {isSubscribed
                ? 'You will receive notifications on this device'
                : isEnabled
                ? 'Permission granted but not subscribed'
                : 'Enable to get instant updates'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
            {isSubscribed ? '✅ Subscribed' : isEnabled ? '⚠️ Partial' : '🔕 Disabled'}
          </span>
        </div>
      </div>

      {/* Status Details */}
      <div className="text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded space-y-2">
        <div className="font-medium mb-2">Status:</div>
        <div className="flex items-center gap-2">
          <span>{isEnabled ? '✅' : '❌'}</span>
          <span>Browser Permission</span>
        </div>
        <div className="flex items-center gap-2">
          <span>{isSubscribed ? '✅' : '❌'}</span>
          <span>Push Subscription</span>
        </div>
      </div>

      {!isSubscribed && (
        <button
          onClick={enableNotifications}
          disabled={loading}
          className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? 'Enabling...' : isEnabled ? 'Complete Subscription' : 'Enable Notifications'}
        </button>
      )}

      {isEnabled && !isSubscribed && (
        <button
          onClick={repairSubscription}
          disabled={repairing}
          className="w-full px-4 py-2 bg-amber-600 text-white rounded hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {repairing && <Loader2 className="h-4 w-4 animate-spin" />}
          {repairing ? 'Repairing...' : 'Repair Subscription'}
        </button>
      )}

      <div className="text-xs text-gray-500 space-y-1">
        <p>• Works on desktop and mobile</p>
        <p>• Receive updates even when app is closed</p>
        <p>• You can disable anytime from browser settings</p>
      </div>
    </div>
  );
}
