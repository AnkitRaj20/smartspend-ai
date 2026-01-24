import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CreditCard, Download, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import axios from 'axios';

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

export default function Billing() {
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        // Check for success/cancel params from Stripe redirect
        if (searchParams.get('success') === 'true') {
            toast.success('Subscription activated successfully!');
        } else if (searchParams.get('canceled') === 'true') {
            toast.info('Checkout canceled');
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

            setSubscription(subResponse.data.subscription);
            setInvoices(invoicesResponse.data.invoices || []);
        } catch (error: any) {
            console.error('Error fetching subscription:', error);
            toast.error('Failed to load subscription data');
        } finally {
            setLoading(false);
        }
    };

    const handleManageBilling = async () => {
        setActionLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.post(
                `${API_URL}/subscription/create-portal`,
                {},
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (response.data.success && response.data.url) {
                window.location.href = response.data.url;
            }
        } catch (error: any) {
            console.error('Error opening billing portal:', error);
            toast.error(error.response?.data?.message || 'Failed to open billing portal');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancelSubscription = async () => {
        if (!confirm('Are you sure you want to cancel your subscription? You will still have access until the end of your billing period.')) {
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
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatCurrency = (amount: number, currency: string = 'usd') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency.toUpperCase(),
        }).format(amount / 100);
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { variant: any; icon: any }> = {
            active: { variant: 'default', icon: CheckCircle },
            trialing: { variant: 'secondary', icon: Clock },
            canceled: { variant: 'destructive', icon: XCircle },
            past_due: { variant: 'destructive', icon: XCircle },
        };

        const config = statusMap[status] || { variant: 'outline', icon: Clock };
        const Icon = config.icon;

        return (
            <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
                <Icon className="h-3 w-3" />
                {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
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

    return (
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
                                <p className="text-muted-foreground">
                                    ${subscription.price}/month
                                </p>
                            )}
                        </div>
                        {subscription && getStatusBadge(subscription.status)}
                    </div>

                    {subscription?.trial_end && new Date(subscription.trial_end) > new Date() && (
                        <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                Free trial ends on {formatDate(subscription.trial_end)}
                            </p>
                        </div>
                    )}

                    {subscription?.cancel_at_period_end && (
                        <div className="bg-destructive/10 p-4 rounded-lg">
                            <p className="text-sm font-medium text-destructive">
                                Your subscription will be canceled on {formatDate(subscription.current_period_end)}
                            </p>
                        </div>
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

                    <Separator />

                    <div className="flex flex-wrap gap-3">
                        {subscription?.plan !== 'free' && (
                            <Button
                                onClick={handleManageBilling}
                                disabled={actionLoading}
                                variant="default"
                            >
                                {actionLoading ? 'Loading...' : 'Manage Payment Methods'}
                            </Button>
                        )}

                        {subscription?.plan === 'free' && (
                            <Button onClick={() => navigate('/pricing')}>
                                Upgrade Plan
                            </Button>
                        )}

                        {subscription?.plan !== 'free' && !subscription?.cancel_at_period_end && (
                            <Button
                                onClick={handleCancelSubscription}
                                disabled={actionLoading}
                                variant="outline"
                            >
                                Cancel Subscription
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Billing History */}
            <Card>
                <CardHeader>
                    <CardTitle>Billing History</CardTitle>
                    <CardDescription>
                        Download your invoices and view payment history
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {invoices.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                            No billing history yet
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {invoices.map((invoice) => (
                                <div
                                    key={invoice.id}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex-1">
                                        <p className="font-medium">
                                            {formatCurrency(invoice.amount_paid, invoice.currency)}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(invoice.paid_at)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Billing period: {formatDate(invoice.period_start)} -{' '}
                                            {formatDate(invoice.period_end)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Badge
                                            variant={invoice.status === 'paid' ? 'default' : 'secondary'}
                                        >
                                            {invoice.status}
                                        </Badge>
                                        {invoice.invoice_pdf && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                            >
                                                <a
                                                    href={invoice.invoice_pdf}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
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
        </div>
    );
}
