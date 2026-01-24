import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Zap, Crown, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { AppSidebar } from '@/components/layout/AppSidebar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

declare global {
    interface Window {
        Razorpay: any;
    }
}

const plans = [
    {
        id: 'free',
        name: 'Free',
        price: '₹0',
        period: '/forever',
        description: 'Perfect for getting started with expense tracking',
        icon: Sparkles,
        features: [
            'Up to 50 expenses/month',
            '2 bank accounts',
            '1 group (5 members)',
            'Basic reports',
            'Recurring expenses',
            'Mobile app access',
        ],
        cta: 'Get Started Free',
        popular: false,
    },
    {
        id: 'pro',
        name: 'Pro',
        price: '₹299',
        period: '/month',
        description: 'For serious budgeters who want more control',
        icon: Crown,
        features: [
            'Up to 1,000 expenses/month',
            '10 bank accounts',
            '5 groups (20 members each)',
            'Advanced reports & analytics',
            'Data export (CSV, PDF)',
            'AI-powered insights',
            'Custom categories',
            'Priority email support',
        ],
        cta: 'Subscribe Now',
        popular: true,
    },
    {
        id: 'premium',
        name: 'Premium',
        price: '₹599',
        period: '/month',
        description: 'For power users who need unlimited everything',
        icon: Users,
        features: [
            'Unlimited expenses',
            'Unlimited bank accounts',
            'Unlimited groups & members',
            'Everything in Pro, plus:',
            'Priority chat support',
            'Bank account sync',
            'Multi-currency support',
            'Advanced analytics',
        ],
        cta: 'Subscribe Now',
        popular: false,
    },
    {
        id: 'family',
        name: 'Family',
        price: '₹899',
        period: '/month',
        description: 'Perfect for families managing finances together',
        icon: Users,
        features: [
            'Everything in Premium, plus:',
            'Up to 5 family members',
            'Shared family dashboard  ',
            'Individual member tracking',
            'Family budget goals',
            'Priority family support',
        ],
        cta: 'Subscribe Now',
        popular: false,
    },
];

export default function Pricing() {
    const [loading, setLoading] = useState<string | null>(null);
    const [scriptLoaded, setScriptLoaded] = useState(false);
    const navigate = useNavigate();

    // Load Razorpay script
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => setScriptLoaded(true);
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const handleSubscribe = async (planId: string) => {
        if (planId === 'free') {
            navigate('/signup');
            return;
        }

        if (!scriptLoaded) {
            toast.error('Payment system is loading, please try again in a moment');
            return;
        }

        setLoading(planId);
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                toast.error('Please login first');
                navigate('/login');
                return;
            }

            // Create subscription via backend
            const response = await axios.post(
                `${API_URL}/subscription/create`,
                { plan: planId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success && response.data.subscriptionId) {
                const { subscriptionId } = response.data;

                // Initialize Razorpay checkout
                const options = {
                    key: RAZORPAY_KEY_ID,
                    subscription_id: subscriptionId,
                    name: 'SmartSpend AI',
                    description: `${planId.toUpperCase()} Plan Subscription`,
                    image: '/logo.png', // Add your logo
                    handler: function (response: any) {
                        // Payment successful
                        toast.success('Subscription activated successfully!');
                        navigate('/billing');
                    },
                    prefill: {
                        email: localStorage.getItem('userEmail') || '',
                    },
                    theme: {
                        color: '#3b82f6',
                    },
                    modal: {
                        ondismiss: function () {
                            setLoading(null);
                            toast.info('Payment cancelled');
                        },
                    },
                };

                const rzp = new window.Razorpay(options);
                rzp.open();
            }
        } catch (error: any) {
            console.error('Error creating subscription:', error);
            toast.error(error.response?.data?.message || 'Failed to start subscription');
        } finally {
            setLoading(null);
        }
    };

    return (
        <AppSidebar>
            <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
                {/* Header */}
                <div className="container mx-auto px-4 py-16 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        Choose Your Plan
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Start free, upgrade when you need more. All plans include our core features.
                    </p>
                    <div className="mt-4">
                        <Badge variant="outline" className="text-sm">
                            🇮🇳 Pricing in Indian Rupees (INR)
                        </Badge>
                    </div>
                </div>

                {/* Pricing Cards */}
                <div className="container mx-auto px-4 pb-20">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                        {plans.map((plan) => {
                            const Icon = plan.icon;
                            return (
                                <Card
                                    key={plan.id}
                                    className={`relative flex flex-col ${plan.popular
                                        ? 'border-primary shadow-xl scale-105'
                                        : ''
                                        }`}
                                >
                                    {plan.popular && (
                                        <div className="absolute -top-4 left-0 right-0 flex justify-center">
                                            <Badge className="bg-primary text-primary-foreground px-4 py-1">
                                                Most Popular
                                            </Badge>
                                        </div>
                                    )}

                                    <CardHeader>
                                        <div className="flex items-center justify-between mb-4">
                                            <Icon className="h-8 w-8 text-primary" />
                                        </div>
                                        <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                        <CardDescription>{plan.description}</CardDescription>
                                    </CardHeader>

                                    <CardContent className="flex-grow">
                                        <div className="mb-6">
                                            <span className="text-4xl font-bold">{plan.price}</span>
                                            <span className="text-muted-foreground">{plan.period}</span>
                                        </div>

                                        <ul className="space-y-3">
                                            {plan.features.map((feature, index) => (
                                                <li key={index} className="flex items-start gap-2">
                                                    <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                                    <span className="text-sm">{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>

                                    <CardFooter className="mt-auto">
                                        <Button
                                            className="w-full"
                                            variant={plan.popular ? 'default' : 'outline'}
                                            onClick={() => handleSubscribe(plan.id)}
                                            disabled={loading === plan.id}
                                        >
                                            {loading === plan.id ? 'Loading...' : plan.cta}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    {/* FAQ Section */}
                    <div className="max-w-3xl mx-auto mt-20">
                        <h2 className="text-3xl font-bold text-center mb-8">
                            Frequently Asked Questions
                        </h2>
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
                                <p className="text-muted-foreground">
                                    Yes! You can cancel your subscription at any time. Your access will
                                    continue until the end of your billing period.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">What payment methods do you accept?</h3>
                                <p className="text-muted-foreground">
                                    We accept all major payment methods through Razorpay including credit/debit cards,
                                    UPI, net banking, and digital wallets.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">What happens to my data if I downgrade?</h3>
                                <p className="text-muted-foreground">
                                    Your data is never deleted. However, you may lose access to certain
                                    features until you upgrade again.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">Can I upgrade or downgrade my plan?</h3>
                                <p className="text-muted-foreground">
                                    Yes! You can change your plan at any time from your billing dashboard.
                                    Changes will be reflected in your next billing cycle.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebar>
    );
}
