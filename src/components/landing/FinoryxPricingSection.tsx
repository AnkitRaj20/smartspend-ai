import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  popular?: boolean;
  dark?: boolean;
}

const PRICING_PLANS: PricingPlan[] = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Essential tracking for everyday spenders.',
    features: [
      'Fast expense & income logging',
      'Up to 2 bank accounts',
      'Monthly budget limits',
      'Basic category breakdown',
      'Offline mobile PWA',
    ],
    cta: 'Start Free',
  },
  {
    name: 'Pro',
    price: '$4.99',
    period: 'per month',
    description: 'For serious budgeters & freelancers.',
    features: [
      'Unlimited accounts & wallets',
      'Voice input & smart shortcuts',
      'Unlimited recurring subscriptions',
      'PDF & CSV export statements',
      'Push notification alerts',
      'Custom categories & icons',
    ],
    cta: 'Go Pro',
  },
  {
    name: 'Premium AI',
    price: '$9.99',
    period: 'per month',
    description: 'Self-driving AI financial intelligence.',
    features: [
      'Everything in Pro plan',
      'Personalized AI Financial Advisor',
      'Predictive overspending guardrails',
      'Receipt OCR document parser',
      'Investment & SIP portfolio sync',
      'Priority 24/7 dedicated support',
    ],
    cta: 'Get Premium AI',
    popular: true,
    dark: true,
  },
  {
    name: 'Family & Groups',
    price: '$14.99',
    period: 'per month',
    description: 'Shared wealth management for households.',
    features: [
      'Everything in Premium AI',
      'Up to 5 family/team members',
      'Unlimited shared group ledgers',
      'Smart debt settlement links',
      'Shared household analytics',
    ],
    cta: 'Start Family',
  },
];

export const FinoryxPricingSection: React.FC = () => {
  return (
    <section id="pricing" className="bg-[#F5F5F5] px-6 py-24 border-t border-black/5">
      <div className="max-w-[88rem] mx-auto">
        {/* Header */}
        <div className="max-w-3xl mb-16">
          <p className="text-black/60 text-sm mb-2 font-medium tracking-wide">
            Predictable & Transparent
          </p>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl font-medium leading-tight mb-6 text-black"
            style={{ letterSpacing: '-0.04em' }}
          >
            Simple plans for every financial journey
          </h2>
          <p className="text-black/70 text-lg md:text-xl leading-relaxed font-normal">
            Start completely free. Upgrade anytime to unlock autonomous AI insights and team ledgers.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRICING_PLANS.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                plan.dark
                  ? 'bg-[#2B2644] text-white shadow-xl ring-1 ring-white/10'
                  : 'bg-white text-black border border-black/5 shadow-sm hover:shadow-md'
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
                  className={`text-2xl font-medium mb-1 ${plan.dark ? 'text-white' : 'text-black'}`}
                  style={{ letterSpacing: '-0.02em' }}
                >
                  {plan.name}
                </h3>
                <p className={`text-sm mb-6 ${plan.dark ? 'text-white/60' : 'text-black/60'}`}>
                  {plan.description}
                </p>

                {/* Price Display */}
                <div className="mb-6 flex items-baseline gap-1">
                  <span
                    className={`text-4xl font-medium ${plan.dark ? 'text-white' : 'text-black'}`}
                    style={{ letterSpacing: '-0.03em' }}
                  >
                    {plan.price}
                  </span>
                  <span className={`text-xs ${plan.dark ? 'text-white/60' : 'text-black/50'}`}>
                    /{plan.period}
                  </span>
                </div>

                {/* Feature List */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          plan.dark ? 'text-emerald-400' : 'text-black'
                        }`}
                      />
                      <span className={plan.dark ? 'text-white/80' : 'text-black/70'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <Link
                to="/signup"
                className={`w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full font-medium text-sm transition-all duration-200 active:scale-95 ${
                  plan.dark
                    ? 'bg-white text-black hover:bg-gray-100 shadow-md'
                    : 'bg-black text-white hover:bg-gray-800'
                }`}
              >
                <span>{plan.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FinoryxPricingSection;
