import { useNavigate } from 'react-router-dom';
import { Crown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface UpgradePromptProps {
    open: boolean;
    onClose: () => void;
    feature: string;
    currentPlan: string;
    requiredPlan?: string;
}

export default function UpgradePrompt({
    open,
    onClose,
    feature,
    currentPlan,
    requiredPlan = 'pro',
}: UpgradePromptProps) {
    const navigate = useNavigate();

    const handleUpgrade = () => {
        navigate('/pricing');
        onClose();
    };

    const planNames: Record<string, string> = {
        free: 'Free',
        pro: 'Pro',
        premium: 'Premium',
        family: 'Family',
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Crown className="h-6 w-6 text-primary" />
                            <DialogTitle>Upgrade Required</DialogTitle>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="h-6 w-6"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    <DialogDescription>
                        {feature} is a premium feature
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm">
                            <span className="font-medium">Current Plan:</span>{' '}
                            {planNames[currentPlan] || 'Free'}
                        </p>
                        <p className="text-sm mt-2">
                            <span className="font-medium">Required Plan:</span>{' '}
                            {planNames[requiredPlan] || 'Pro'} or higher
                        </p>
                    </div>

                    <p className="text-sm text-muted-foreground">
                        Upgrade your plan to unlock {feature.toLowerCase()} and many more
                        advanced features. Start with a free trial today!
                    </p>

                    {requiredPlan === 'pro' && (
                        <div className="bg-primary/10 p-3 rounded-lg">
                            <p className="text-sm font-medium">Pro Plan includes:</p>
                            <ul className="text-sm mt-2 space-y-1 list-disc list-inside text-muted-foreground">
                                <li>Up to 1,000 expenses/month</li>
                                <li>Data export (CSV, PDF)</li>
                                <li>AI-powered insights</li>
                                <li>14-day free trial</li>
                            </ul>
                        </div>
                    )}
                </div>

                <DialogFooter className="flex gap-2">
                    <Button variant="outline" onClick={onClose}>
                        Maybe Later
                    </Button>
                    <Button onClick={handleUpgrade}>
                        <Crown className="h-4 w-4 mr-2" />
                        Upgrade Now
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
