import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CreditCard, Download, Calendar, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import axios from 'axios';
import { AppSidebar } from '@/components/layout/AppSidebar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Subscription {
    plan: string;
    status: string;
    current_period_end: string;
    cancel_at_period_end: boolean;
    planName: string;
    price: number;
    trial_end?: string;
}

interface Invoice {
    id: string;
    amount_paid: number;
    currency: string;
    status: string;
    invoice_pdf: string;
    paid_at: string;
    period_start: string;
    period_end: string;
}

const PLAN_NAMES: Record<string, string> = {
    free: 'Free',
    pro: 'Pro',
    premium: 'Premium',
    family: 'Family',
};

const PLAN_PRICES: Record<string, number> = {
    free: 0,
    pro: 299,
    premium: 599,
    family: 899,
};

export default function Billing() {
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        // Check for payment status from Razorpay redirect
        if (searchParams.get('success') === 'true') {
            toast.success('Payment successful! Subscription activated.');
        } else if (searchParams.get('canceled') === 'true') {
            toast.info('Payment canceled');
        }

        fetchSubscriptionData();
    }, [searchParams]);

    const fetchSubscriptionData = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                navigate('/login');
                return;
            }

            const [subResponse, invoicesResponse] = await Promise.all([
                axios.get(`${API_URL}/subscription/current`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                axios.get(`${API_URL}/subscription/billing-history`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            // Transform the response to include plan name and price
            const sub = subResponse.data.subscription;
            if (sub) {
                sub.planName = PLAN_NAMES[sub.plan] || sub.plan;
                sub.price = PLAN_PRICES[sub.plan] || 0;
            }

            setSubscription(sub);
            setInvoices(invoicesResponse.data.invoices || []);
        } catch (error: any) {
            console.error('Error fetching subscription:', error);
            toast.error('Failed to load subscription data');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelSubscription = async () => {
        if (
            !confirm(
                'Are you sure you want to cancel your subscription? You will still have access until the end of your billing period.'
            )
        ) {
            return;
        }

        setActionLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            await axios.post(
                `${API_URL}/subscription/cancel`,
                {},
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            toast.success('Subscription will be canceled at the end of the billing period');
            fetchSubscriptionData();
        } catch (error: any) {
            console.error('Error canceling subscription:', error);
            toast.error(error.response?.data?.message || 'Failed to cancel subscription');
        } finally {
            setActionLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatCurrency = (amount: number, currency: string = 'INR') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency.toUpperCase(),
            maximumFractionDigits: 0,
        }).format(amount / 100);
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { variant: any; icon: any; label: string }> = {
            active: { variant: 'default', icon: CheckCircle, label: 'Active' },
            trialing: { variant: 'secondary', icon: Clock, label: 'Trial' },
            created: { variant: 'outline', icon: Clock, label: 'Pending' },
            authenticated: { variant: 'outline', icon: Clock, label: 'Pending' },
            canceled: { variant: 'destructive', icon: XCircle, label: 'Canceled' },
            cancelled: { variant: 'destructive', icon: XCircle, label: 'Canceled' },
            expired: { variant: 'destructive', icon: XCircle, label: 'Expired' },
            paused: { variant: 'outline', icon: AlertCircle, label: 'Paused' },
        };

        const config = statusMap[status] || { variant: 'outline', icon: Clock, label: status };
        const Icon = config.icon;

        return (
            <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
                <Icon className="h-3 w-3" />
                {config.label}
            </Badge>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Loading subscription details...</p>
            </div>
        );
    }

    const isFreePlan = !subscription || subscription.plan === 'free';

    return (
        <AppSidebar>
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <h1 className="text-3xl font-bold mb-8">Billing & Subscription</h1>

                {/* Current Subscription */}
                <Card className="mb-8">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl">Current Plan</CardTitle>
                                <CardDescription>Manage your subscription and billing</CardDescription>
                            </div>
                            <CreditCard className="h-8 w-8 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold">{subscription?.planName || 'Free'}</p>
                                {subscription && subscription.price > 0 && (
                                    <p className="text-muted-foreground">₹{subscription.price}/month</p>
                                )}
                            </div>
                            {subscription && getStatusBadge(subscription.status)}
                        </div>

                        {subscription?.trial_end && new Date(subscription.trial_end) > new Date() && (
                            <Alert>
                                <Clock className="h-4 w-4" />
                                <AlertDescription>
                                    Free trial ends on {formatDate(subscription.trial_end)}. You will be charged ₹
                                    {subscription.price} after the trial ends.
                                </AlertDescription>
                            </Alert>
                        )}

                        {subscription?.cancel_at_period_end && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Your subscription will be canceled on {formatDate(subscription.current_period_end)}.
                                    You'll be downgraded to the Free plan.
                                </AlertDescription>
                            </Alert>
                        )}

                        {subscription && subscription.plan !== 'free' && subscription.current_period_end && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span>
                                    {subscription.cancel_at_period_end ? 'Access until' : 'Renews on'}{' '}
                                    {formatDate(subscription.current_period_end)}
                                </span>
                            </div>
                        )}

                        {isFreePlan && (
                            <Alert>
                                <AlertDescription>
                                    You're currently on the Free plan. Upgrade to unlock more features and unlimited access!
                                </AlertDescription>
                            </Alert>
                        )}

                        <Separator />

                        <div className="flex flex-wrap gap-3">
                            {isFreePlan ? (
                                <Button onClick={() => navigate('/pricing')}>Upgrade Plan</Button>
                            ) : (
                                <>
                                    <Button onClick={() => navigate('/pricing')} variant="outline">
                                        Change Plan
                                    </Button>

                                    {!subscription?.cancel_at_period_end && (
                                        <Button
                                            onClick={handleCancelSubscription}
                                            disabled={actionLoading}
                                            variant="outline"
                                        >
                                            {actionLoading ? 'Processing...' : 'Cancel Subscription'}
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Billing History */}
                <Card>
                    <CardHeader>
                        <CardTitle>Billing History</CardTitle>
                        <CardDescription>View your payment history and download invoices</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {invoices.length === 0 ? (
                            <div className="text-center py-12">
                                <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                <p className="text-muted-foreground">No billing history yet</p>
                                {isFreePlan && (
                                    <Button onClick={() => navigate('/pricing')} className="mt-4" variant="outline">
                                        View Plans
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {invoices.map((invoice) => (
                                    <div
                                        key={invoice.id}
                                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex-1">
                                            <p className="font-medium">{formatCurrency(invoice.amount_paid, invoice.currency)}</p>
                                            <p className="text-sm text-muted-foreground">{formatDate(invoice.paid_at)}</p>
                                            <p className="text-xs text-muted-foreground">
                                                Billing period: {formatDate(invoice.period_start)} - {formatDate(invoice.period_end)}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                                                {invoice.status}
                                            </Badge>
                                            {invoice.invoice_pdf && (
                                                <Button size="sm" variant="outline" asChild>
                                                    <a href={invoice.invoice_pdf} target="_blank" rel="noopener noreferrer">
                                                        <Download className="h-4 w-4 mr-2" />
                                                        PDF
                                                    </a>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Payment Info */}
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Payment Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2 text-sm text-muted-foreground">
                            <p>
                                <strong>Currency:</strong> Indian Rupee (INR - ₹)
                            </p>
                            <p>
                                <strong>Payment Gateway:</strong> Razorpay
                            </p>
                            <p>
                                <strong>Accepted Methods:</strong> Credit/Debit Cards, UPI, Net Banking, Wallets
                            </p>
                            <p className="pt-2">
                                All payments are securely processed through Razorpay. Your payment information is never
                                stored on our servers.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppSidebar>
    );
}
