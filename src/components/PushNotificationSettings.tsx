import { useState, useEffect } from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { notificationsService } from '@/services/dataService';

export function PushNotificationSettings() {
  const { isSubscribed, permission, subscribeUser, unsubscribeUser } = usePushNotifications();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubscribe = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const success = await subscribeUser();
      if (success) {
        setMessage('✅ Successfully subscribed to push notifications!');
      } else {
        setMessage('❌ Failed to subscribe. Please check permissions.');
      }
    } catch (error) {
      setMessage('❌ Error subscribing to notifications.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const success = await unsubscribeUser();
      if (success) {
        setMessage('✅ Successfully unsubscribed from push notifications.');
      } else {
        setMessage('❌ Failed to unsubscribe.');
      }
    } catch (error) {
      setMessage('❌ Error unsubscribing from notifications.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getPermissionStatus = () => {
    if (permission === 'granted') return '✅ Granted';
    if (permission === 'denied') return '❌ Denied';
    return '⚠️ Not requested';
  };

  return (
    <div className="space-y-4 p-4 border rounded-lg">
      <h3 className="text-lg font-semibold">Push Notifications</h3>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Status:</span>
          <span className="text-sm font-medium">
            {isSubscribed ? '🔔 Subscribed' : '🔕 Not subscribed'}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Permission:</span>
          <span className="text-sm font-medium">{getPermissionStatus()}</span>
        </div>
      </div>

      {message && (
        <div className="text-sm p-2 bg-gray-100 rounded">
          {message}
        </div>
      )}

      <div className="flex gap-2">
        {!isSubscribed ? (
          <button
            onClick={handleSubscribe}
            disabled={loading || permission === 'denied'}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Subscribing...' : 'Enable Notifications'}
          </button>
        ) : (
          <button
            onClick={handleUnsubscribe}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? 'Unsubscribing...' : 'Disable Notifications'}
          </button>
        )}
      </div>

      {permission === 'denied' && (
        <p className="text-xs text-red-600">
          Notifications are blocked. Please enable them in your browser settings.
        </p>
      )}
    </div>
  );
}
