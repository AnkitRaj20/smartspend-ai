import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Zap, Crown, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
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
        description: 'Essential tracking for everyday spenders.',
        features: [
            'Fast expense & income logging',
            'Up to 2 bank accounts',
            'Monthly budget limits',
            'Basic category breakdown',
            'Offline mobile PWA',
        ],
        cta: 'Get Started Free',
        popular: false,
        dark: false,
    },
    {
        id: 'pro',
        name: 'Pro',
        price: '₹299',
        period: '/month',
        description: 'For serious budgeters & freelancers.',
        features: [
            'Unlimited accounts & wallets',
            'Voice input & smart shortcuts',
            'Unlimited recurring subscriptions',
            'PDF & CSV export statements',
            'Push notification alerts',
            'Custom categories & icons',
        ],
        cta: 'Subscribe Pro',
        popular: false,
        dark: false,
    },
    {
        id: 'premium',
        name: 'Premium AI',
        price: '₹599',
        period: '/month',
        description: 'Self-driving AI financial intelligence.',
        features: [
            'Everything in Pro plan',
            'Personalized AI Financial Advisor',
            'Predictive overspending guardrails',
            'Receipt OCR document parser',
            'Investment & SIP portfolio sync',
            'Priority 24/7 dedicated support',
        ],
        cta: 'Subscribe Premium',
        popular: true,
        dark: true,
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
                    <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        {plans.map((plan) => (
                            <div
                                key={plan.id}
                                className={`rounded-2xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                                    plan.dark
                                        ? 'bg-[#2B2644] text-white shadow-xl ring-1 ring-white/10'
                                        : 'bg-white dark:bg-[#111111] text-black dark:text-white border border-black/5 dark:border-white/5 shadow-sm hover:shadow-md'
                                }`}
                            >
                                <div>
                                    {/* Popular pill */}
                                    {plan.popular && (
                                        <div className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold tracking-wide uppercase mb-4 backdrop-blur-sm">
                                            Most Popular
                                        </div>
                                    )}

                                    <h3
                                        className={`text-2xl font-medium mb-1 ${plan.dark ? 'text-white' : 'text-black dark:text-white'}`}
                                        style={{ letterSpacing: '-0.02em' }}
                                    >
                                        {plan.name}
                                    </h3>
                                    <p className={`text-sm mb-6 ${plan.dark ? 'text-white/60' : 'text-black/60 dark:text-white/60'}`}>
                                        {plan.description}
                                    </p>

                                    {/* Price Display */}
                                    <div className="mb-6 flex items-baseline gap-1">
                                        <span
                                            className={`text-4xl font-medium ${plan.dark ? 'text-white' : 'text-black dark:text-white'}`}
                                            style={{ letterSpacing: '-0.03em' }}
                                        >
                                            {plan.price}
                                        </span>
                                        <span className={`text-xs ${plan.dark ? 'text-white/60' : 'text-black/50 dark:text-white/50'}`}>
                                            {plan.period}
                                        </span>
                                    </div>

                                    {/* Feature List */}
                                    <ul className="space-y-3 mb-8">
                                        {plan.features.map((feat, fIdx) => (
                                            <li key={fIdx} className="flex items-start gap-2.5 text-sm">
                                                <Check
                                                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                                                        plan.dark ? 'text-emerald-400' : 'text-black dark:text-white'
                                                    }`}
                                                />
                                                <span className={plan.dark ? 'text-white/80' : 'text-black/70 dark:text-white/70'}>
                                                    {feat}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Action Button */}
                                <button
                                    onClick={() => handleSubscribe(plan.id)}
                                    disabled={loading === plan.id}
                                    className={`w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full font-medium text-sm transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                                        plan.dark
                                            ? 'bg-white text-black hover:bg-gray-100 shadow-md'
                                            : 'bg-black dark:bg-white text-white dark:text-black hover:scale-95'
                                    }`}
                                >
                                    <span>{loading === plan.id ? 'Loading...' : plan.cta}</span>
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* FAQ Section */}
                    <div className="max-w-3xl mx-auto mt-20 text-left">
                        <h2 className="text-3xl font-bold text-center mb-8">
                            Frequently Asked Questions
                        </h2>
                        <Accordion type="single" collapsible className="w-full bg-white dark:bg-[#111111] p-6 rounded-2xl border border-black/5 dark:border-white/5">
                            <AccordionItem value="item-1">
                                <AccordionTrigger className="text-lg font-medium">Can I cancel anytime?</AccordionTrigger>
                                <AccordionContent className="text-muted-foreground leading-relaxed">
                                    Absolutely. You can cancel your subscription at any time directly from your billing dashboard. Your premium access will continue until the end of your current billing period.
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-2">
                                <AccordionTrigger className="text-lg font-medium">What payment methods do you accept?</AccordionTrigger>
                                <AccordionContent className="text-muted-foreground leading-relaxed">
                                    We use Razorpay to securely process all transactions. We accept all major credit and debit cards, UPI (Google Pay, PhonePe, Paytm), net banking, and digital wallets.
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-3">
                                <AccordionTrigger className="text-lg font-medium">What happens to my data if I downgrade?</AccordionTrigger>
                                <AccordionContent className="text-muted-foreground leading-relaxed">
                                    Your data is 100% safe and never deleted. If you downgrade, you will simply lose access to premium features (like AI insights and unlimited accounts) until you choose to upgrade again. Your existing data remains intact.
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-4">
                                <AccordionTrigger className="text-lg font-medium">Can I upgrade or downgrade my plan?</AccordionTrigger>
                                <AccordionContent className="text-muted-foreground leading-relaxed">
                                    Yes! You can change your plan at any time. When upgrading, the new features are unlocked instantly. When downgrading, the changes will reflect at the start of your next billing cycle.
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                </div>
            </div>
        </AppSidebar>
    );
}
