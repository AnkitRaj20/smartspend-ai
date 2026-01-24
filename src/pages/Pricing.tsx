import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Zap, Crown, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const plans = [
    {
        id: 'free',
        name: 'Free',
        price: '$0',
        period: '/forever',
        description: 'Perfect for getting started with expense tracking',
        icon: Zap,
        features: [
            'Up to 50 expenses/month',
            '2 bank accounts',
            '1 group (5 members)',
            'Basic reports',
            'Recurring expenses',
            'Mobile app access',
        ],
        limitations: [
            'No data export',
            'No AI insights',
            'No priority support',
        ],
        cta: 'Get Started',
        popular: false,
    },
    {
        id: 'pro',
        name: 'Pro',
        price: '$9.99',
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
            '14-day free trial',
        ],
        limitations: [],
        cta: 'Start Free Trial',
        popular: true,
    },
    {
        id: 'premium',
        name: 'Premium',
        price: '$19.99',
        period: '/month',
        description: 'For power users who need unlimited everything',
        icon: Users,
        features: [
            'Unlimited expenses',
            'Unlimited bank accounts',
            'Unlimited groups & members',
            'Everything in Pro, plus:',
            'Priority chat support',
            'Bank account sync (coming soon)',
            'Multi-currency support',
            'Custom branding',
            '30-day free trial',
        ],
        limitations: [],
        cta: 'Start Free Trial',
        popular: false,
    },
];

export default function Pricing() {
    const [loading, setLoading] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSubscribe = async (planId: string) => {
        if (planId === 'free') {
            navigate('/signup');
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

            const response = await axios.post(
                `${API_URL}/subscription/create-checkout`,
                { plan: planId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data.success && response.data.url) {
                // Redirect to Stripe Checkout
                window.location.href = response.data.url;
            }
        } catch (error: any) {
            console.error('Error creating checkout:', error);
            toast.error(error.response?.data?.message || 'Failed to start checkout');
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            {/* Header */}
            <div className="container mx-auto px-4 py-16 text-center">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                    Choose Your Plan
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Start free, upgrade when you need more. All plans include our core features.
                </p>
            </div>

            {/* Pricing Cards */}
            <div className="container mx-auto px-4 pb-20">
                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {plans.map((plan) => {
                        const Icon = plan.icon;
                        return (
                            <Card
                                key={plan.id}
                                className={`relative ${plan.popular
                                        ? 'border-primary shadow-xl scale-105 md:scale-110'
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
                                        {plan.id !== 'free' && (
                                            <Badge variant="outline">Free Trial</Badge>
                                        )}
                                    </div>
                                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                    <CardDescription>{plan.description}</CardDescription>
                                </CardHeader>

                                <CardContent>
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

                                <CardFooter>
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
                            <h3 className="font-semibold mb-2">What happens to my data if I downgrade?</h3>
                            <p className="text-muted-foreground">
                                Your data is never deleted. However, you may lose access to certain
                                features until you upgrade again.
                            </p>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Do you offer refunds?</h3>
                            <p className="text-muted-foreground">
                                We offer a 14-30 day free trial depending on your plan. If you're not
                                satisfied, please contact support within 7 days of your first payment.
                            </p>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Can I upgrade or downgrade my plan?</h3>
                            <p className="text-muted-foreground">
                                Yes! You can change your plan at any time from your billing dashboard.
                                Changes are prorated automatically.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
