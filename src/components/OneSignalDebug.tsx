import { useState, useEffect } from 'react';

export function OneSignalDebug() {
  const [status, setStatus] = useState<string[]>([]);

  useEffect(() => {
    const logs: string[] = [];
    
    // Check if OneSignal is loaded
    if (window.OneSignal) {
      logs.push('✅ window.OneSignal exists');
    } else {
      logs.push('❌ window.OneSignal NOT found');
    }

    // Check if script is loaded
    const script = document.querySelector('script[src*="OneSignalSDK"]');
    if (script) {
      logs.push('✅ OneSignal script tag found');
    } else {
      logs.push('❌ OneSignal script tag NOT found');
    }

    // Check protocol
    logs.push(`Protocol: ${window.location.protocol}`);
    
    // Check if localhost
    logs.push(`Host: ${window.location.host}`);

    setStatus(logs);

    // Wait and check again
    setTimeout(() => {
      const newLogs = [...logs];
      if (window.OneSignal) {
        newLogs.push('✅ OneSignal loaded after 2s');
      } else {
        newLogs.push('❌ OneSignal still not loaded after 2s');
      }
      setStatus(newLogs);
    }, 2000);
  }, []);

  return (
    <div className="fixed bottom-4 left-4 bg-gray-900 text-white p-4 rounded-lg text-xs font-mono max-w-md z-50">
      <div className="font-bold mb-2">OneSignal Debug:</div>
      {status.map((log, i) => (
        <div key={i}>{log}</div>
      ))}
    </div>
  );
}
