import { useServiceWorker } from '@/hooks/useServiceWorker';
import { Button } from '@/components/ui/button';
import { X, RefreshCw, Wifi, WifiOff } from 'lucide-react';

export function UpdateNotification() {
    const { needRefresh, offlineReady, updateApp, closeNotification, isInstalled } = useServiceWorker();

    // Don't show notification if app is not installed as PWA
    if (!isInstalled) {
        return null;
    }

    if (!needRefresh && !offlineReady) {
        return null;
    }

    return (
        <div className="fixed bottom-4 right-4 z-50 max-w-md animate-in slide-in-from-bottom-5">
            <div className="bg-card border border-border rounded-lg shadow-lg p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                        {needRefresh ? (
                            <>
                                <div className="flex items-center gap-2 mb-2">
                                    <RefreshCw className="h-5 w-5 text-primary" />
                                    <h3 className="font-semibold text-sm">Update Available</h3>
                                </div>
                                <p className="text-sm text-muted-foreground mb-3">
                                    A new version is ready. Click update to get the latest features and improvements.
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        onClick={updateApp}
                                        size="sm"
                                        className="flex-1"
                                    >
                                        <RefreshCw className="h-4 w-4 mr-2" />
                                        Update Now
                                    </Button>
                                    <Button
                                        onClick={closeNotification}
                                        size="sm"
                                        variant="outline"
                                    >
                                        Later
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center gap-2 mb-1">
                                    <Wifi className="h-5 w-5 text-success" />
                                    <h3 className="font-semibold text-sm">Ready for Offline Use</h3>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Finoryx can now work without an internet connection.
                                </p>
                            </>
                        )}
                    </div>
                    <button
                        onClick={closeNotification}
                        className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                        aria-label="Close notification"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
