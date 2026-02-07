import { useState } from 'react';
import { useServiceWorker } from '@/hooks/useServiceWorker';
import { Button } from '@/components/ui/button';
import { RefreshCw, Check } from 'lucide-react';
import { toast } from 'sonner';

export function CheckForUpdatesButton() {
    const { checkForUpdate } = useServiceWorker();
    const [checking, setChecking] = useState(false);

    const handleCheckForUpdates = async () => {
        setChecking(true);
        try {
            await checkForUpdate();
            toast.success('App is up to date!', {
                description: 'You are using the latest version of Finoryx.',
            });
        } catch (error) {
            toast.error('Failed to check for updates', {
                description: 'Please try again later.',
            });
        } finally {
            setTimeout(() => setChecking(false), 1000);
        }
    };

    return (
        <Button
            onClick={handleCheckForUpdates}
            disabled={checking}
            className="w-full"
        >
            {checking ? (
                <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Checking for Updates...
                </>
            ) : (
                <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Check for Updates
                </>
            )}
        </Button>
    );
}
