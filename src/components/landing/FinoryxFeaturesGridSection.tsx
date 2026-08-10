import React from 'react';
import { 
  Zap, 
  Mic, 
  Building2, 
  Target, 
  Repeat, 
  Users, 
  Brain, 
  TrendingUp, 
  FileSpreadsheet, 
  Smartphone,
  ShieldCheck,
  BellRing
} from 'lucide-react';

interface FeatureItem {
  icon: React.ElementType;
  title: string;
  category: string;
  description: string;
  highlight?: string;
  isAiOrGrowth?: boolean;
}

const ALL_FINORYX_FEATURES: FeatureItem[] = [
  {
    icon: Mic,
    category: 'AI Voice & OCR',
    title: 'Voice-to-Expense NLP',
    description: 'Speak naturally: "₹1,200 dinner at Smoke House Deli split with Rohan" — AI extracts amounts, categories, and tags automatically.',
    highlight: '0.8s Voice Parsing',
    isAiOrGrowth: true,
  },
  {
    icon: Zap,
    category: 'Speed & UX',
    title: 'Ultra-Fast 2-Tap Logging',
    description: 'Designed for lazy track enthusiasts with customizable quick-action presets, recent merchants, and instant smart defaults.',
    highlight: '3x Faster than Excel',
  },
  {
    icon: Building2,
    category: 'Accounts',
    title: 'Multi-Account & Wallets',
    description: 'Track cash, savings, credit cards, and digital wallets in one place with automatic net-worth recalculations.',
    highlight: 'Real-time Net Worth',
    isAiOrGrowth: true,
  },
  {
    icon: Target,
    category: 'Budgeting',
    title: 'Category Budget Limits',
    description: 'Set monthly category budgets. Color-coded progress bars help you monitor spending and prevent overspending.',
    highlight: 'Visual Progress Bars',
  },
  {
    icon: Users,
    category: 'Social Ledger',
    title: 'Group Expense Splitting',
    description: 'Split shared flat rent, vacation trips, and weekend dinners with smart settlement optimization that minimizes total transactions.',
    highlight: 'Debt Simplification',
  },
  {
    icon: Repeat,
    category: 'Automation',
    title: 'Subscription & Recurring Engine',
    description: 'Auto-track rent, utilities, Netflix, and software licenses. Get upcoming charge alerts before renewal dates.',
    highlight: 'Zero Bill Leakage',
    isAiOrGrowth: true,
  },
  {
    icon: Brain,
    category: 'Intelligence',
    title: 'Personalized AI Advisor',
    description: 'Tailored spending reviews based on your occupation, providing tax-saving ideas and smart habit adjustments.',
    highlight: 'Custom LLM Insights',
    isAiOrGrowth: true,
  },
  {
    icon: TrendingUp,
    category: 'Wealth',
    title: 'SIP & Investment Growth',
    description: 'Monitor mutual funds, stocks, fixed deposits, and gold alongside daily expenditures to maintain optimal savings ratios.',
    highlight: 'Asset Allocation',
    isAiOrGrowth: true,
  },
  {
    icon: FileSpreadsheet,
    category: 'Data Freedom',
    title: 'Instant CSV & PDF Reports',
    description: 'Export structured financial statements for tax audits, accountant reviews, or personal backups with a single tap.',
    highlight: 'One-click Export',
  },
  {
    icon: Smartphone,
    category: 'Mobile First',
    title: 'Offline-First PWA',
    description: 'Install directly on iOS and Android with instantaneous load times, local caching, and background sync.',
    highlight: 'Works 100% Offline',
  },
  {
    icon: BellRing,
    category: 'Notifications',
    title: 'Smart Push Reminders',
    description: 'Gentle daily logging reminders and instant alerts when recurring payments or unusual charges are detected.',
    highlight: 'OneSignal Integrated',
  },
  {
    icon: ShieldCheck,
    category: 'Security',
    title: 'Biometric & Encrypted Storage',
    description: 'All your financial records are protected with bank-grade encryption and optional biometric face/fingerprint unlock.',
    highlight: 'AES-256 Protected',
  },
];

export const FinoryxFeaturesGridSection: React.FC = () => {
  return (
    <section id="features" className="bg-[#F5F5F5] px-6 py-24 border-t border-black/5">
      <div className="max-w-[88rem] mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <p className="text-black/60 text-sm mb-2 font-medium tracking-wide">
            Comprehensive Capability Suite
          </p>
          <h2
            className="text-4xl sm:text-5xl md:text-6xl font-medium leading-tight mb-6 text-black"
            style={{ letterSpacing: '-0.04em' }}
          >
            Built for effortless financial control
          </h2>
          <p className="text-black/70 text-lg md:text-xl leading-relaxed font-normal">
            Every tool you need to eliminate money stress, track shared expenses, and grow your net worth without tedious manual bookkeeping.
          </p>
        </div>

        {/* 3-Column Modern Fintech Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ALL_FINORYX_FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-7 border border-black/5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Icon + Category + Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#2B2644] text-white flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    {feature.highlight && (
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${
                          feature.isAiOrGrowth
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
                            : 'bg-black/5 text-black/70 group-hover:bg-black/10 group-hover:text-black'
                        }`}
                      >
                        {feature.highlight}
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3
                    className="text-xl font-medium text-black mb-2.5 group-hover:text-black transition-colors"
                    style={{ letterSpacing: '-0.02em' }}
                  >
                    {feature.title}
                  </h3>
                  <p className="text-black/60 text-sm leading-relaxed font-normal">
                    {feature.description}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-black/5 flex items-center justify-between text-xs text-black/40 font-medium">
                  <span>{feature.category}</span>
                  <span className="group-hover:translate-x-1 transition-transform text-black/60">→</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FinoryxFeaturesGridSection;
