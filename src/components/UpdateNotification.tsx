import { useServiceWorker } from '@/hooks/useServiceWorker';
import { Button } from '@/components/ui/button';
import { X, RefreshCw } from 'lucide-react';

export function UpdateNotification() {
    const { needRefresh, offlineReady, updateApp, closeNotification } = useServiceWorker();

    if (!needRefresh && !offlineReady) {
        return null;
    }

    return (
        <div className="fixed bottom-4 right-4 z-50 max-w-md">
            <div className="bg-card border border-border rounded-lg shadow-lg p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                        {needRefresh ? (
                            <>
                                <div className="flex items-center gap-2 mb-2">
                                    <RefreshCw className="h-5 w-5 text-primary" />
                                    <h3 className="font-semibold text-sm">New Version Available!</h3>
                                </div>
                                <p className="text-sm text-muted-foreground mb-3">
                                    A new version of Finoryx is available. Update now to get the latest features and bug fixes.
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
                                <h3 className="font-semibold text-sm mb-1">App Ready to Work Offline</h3>
                                <p className="text-sm text-muted-foreground">
                                    Finoryx is now cached and ready to use offline.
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
