import React, { useState } from 'react';
import { 
  ArrowRight, 
  Users, 
  Repeat, 
  TrendingUp, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Smartphone,
  Mic,
  Receipt,
  Check
} from 'lucide-react';

interface FinoryxUseModesSectionProps {
  onExploreMode?: (modeKey: string) => void;
}

interface UseMode {
  id: string;
  label: string;
  icon: React.ElementType;
  title: string;
  badge: string;
  description: string;
  previewData: {
    title: string;
    totalLabel: string;
    totalAmount: string;
    items: Array<{
      title: string;
      subtitle: string;
      amount?: string;
      status: string;
      statusType: 'success' | 'warning' | 'neutral';
    }>;
    footerNote: string;
  };
}

const USE_MODES: UseMode[] = [
  {
    id: 'groups',
    label: 'Group Split',
    icon: Users,
    title: 'Shared Expenses & Trips',
    badge: '3x Debt Simplification',
    description:
      'Eliminate awkward bill splitting. Create shared trip, apartment, or team ledgers with automatic debt simplification and one-click settlements.',
    previewData: {
      title: 'Goa Vacation 2026 • 4 Members',
      totalLabel: 'Group Total Spent',
      totalAmount: '₹28,400.00',
      items: [
        {
          title: 'Villa Stay & Food Tab',
          subtitle: 'Paid by You (Split 4 ways)',
          amount: '₹14,200',
          status: 'Rohan owes you ₹3,550',
          statusType: 'success',
        },
        {
          title: 'Fuel & Airport Cabs',
          subtitle: 'Paid by Priya Mehta',
          amount: '₹4,800',
          status: 'Settled Up',
          statusType: 'neutral',
        },
      ],
      footerNote: '✦ 3 redundant bank transfers simplified to 1 direct settlement',
    },
  },
  {
    id: 'recurring',
    label: 'Smart Subscriptions',
    icon: Repeat,
    title: 'Zero Leakage Subscriptions',
    badge: 'Auto-Renewal Audit',
    description:
      'Detect hidden recurring charges, forecast renewal dates, and optimize monthly cash flow across Netflix, cloud services, and gym memberships.',
    previewData: {
      title: 'Monthly Recurring Subscriptions',
      totalLabel: 'Monthly Commitment',
      totalAmount: '₹4,299 / mo',
      items: [
        {
          title: 'Netflix Premium 4K',
          subtitle: 'Billing cycle: 12th monthly',
          amount: '₹649/mo',
          status: 'Renews in 3 days',
          statusType: 'warning',
        },
        {
          title: 'Figma Professional',
          subtitle: 'Annual billing schedule',
          amount: '₹1,200/mo',
          status: 'Active & Verified',
          statusType: 'success',
        },
      ],
      footerNote: '✦ Zero surprise charges with proactive renewal reminders',
    },
  },
  {
    id: 'investments',
    label: 'Wealth Tracking',
    icon: TrendingUp,
    title: 'SIPs & Portfolio Growth',
    badge: 'Real-Time ROI Calc',
    description:
      'Track mutual funds, stocks, gold, and fixed deposits alongside daily spending to maintain healthy savings-to-income ratios effortlessly.',
    previewData: {
      title: 'Monthly Wealth & SIP Allocation',
      totalLabel: 'Total Monthly Inflow',
      totalAmount: '₹35,000 / mo',
      items: [
        {
          title: 'Nifty 50 Index Fund SIP',
          subtitle: 'Auto-debit on 5th of month',
          amount: '₹20,000',
          status: '+16.8% CAGR Return',
          statusType: 'success',
        },
        {
          title: 'Sovereign Gold Bond',
          subtitle: 'Portfolio Hedge Allocation',
          amount: '₹5,000',
          status: '+9.4% Annual Gain',
          statusType: 'success',
        },
      ],
      footerNote: '✦ Healthy 34% monthly savings rate achieved vs 20% target',
    },
  },
  {
    id: 'advisor',
    label: 'AI Wealth Advisor',
    icon: Sparkles,
    title: 'Personalized Financial Advice',
    badge: 'Autonomous LLM Analysis',
    description:
      'Custom LLM financial analyst tailored to your career and savings goals, suggesting high-yield opportunities and tax deduction methods.',
    previewData: {
      title: 'Finoryx AI Spending Intelligence',
      totalLabel: 'Financial Health Score',
      totalAmount: '94 / 100',
      items: [
        {
          title: 'Tax Optimization Insight',
          subtitle: 'Section 80C Remaining Room',
          amount: '₹35,000 Headroom',
          status: 'Recommended Action',
          statusType: 'success',
        },
        {
          title: 'Dining Out Pattern Detected',
          subtitle: '+18% above typical month',
          amount: '₹4,200 delta',
          status: 'Adjustment Suggested',
          statusType: 'warning',
        },
      ],
      footerNote: '✦ Moving idle balance to auto-sweep earns +₹480/mo risk-free',
    },
  },
];

export const FinoryxUseModesSection: React.FC<FinoryxUseModesSectionProps> = ({ onExploreMode }) => {
  const [activeModeId, setActiveModeId] = useState('groups');
  const activeMode = USE_MODES.find((m) => m.id === activeModeId) || USE_MODES[0];

  return (
    <section id="groups" className="bg-[#F5F5F5] px-6 py-24">
      <div className="max-w-[88rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left Column (7 cols): Eyebrow + Heading + Paragraph + Mode Pills + Live Preview Widget */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-black/60 text-sm mb-2 font-medium tracking-wide">
              Finoryx in Practice
            </p>
            <h2
              className="text-5xl md:text-6xl font-medium leading-none mb-6 text-black"
              style={{ letterSpacing: '-0.04em' }}
            >
              Use modes
            </h2>
            <p className="text-black/60 text-base md:text-lg leading-relaxed max-w-xl font-normal mb-8">
              Finoryx adapts to every financial dynamic — from shared flatmate budgets and trip splitting to personal investment growth and zero-leakage subscriptions.
            </p>

            {/* Interactive Mode Pills */}
            <div className="flex flex-wrap gap-2.5 mb-8">
              {USE_MODES.map((mode) => {
                const Icon = mode.icon;
                const isActive = mode.id === activeModeId;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveModeId(mode.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#2B2644] text-white shadow-md'
                        : 'bg-black/5 text-black/70 hover:bg-black/10 hover:text-black'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-black/60'}`} />
                    <span>{mode.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Dynamic Interactive Preview Card Matching Active Mode */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-black/5 shadow-sm transition-all duration-300 mb-8">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/5 flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#2B2644] text-white flex items-center justify-center shadow-sm">
                    <activeMode.icon className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-black">{activeMode.previewData.title}</h4>
                    <p className="text-xs text-black/50">{activeMode.previewData.totalLabel}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-medium text-black" style={{ letterSpacing: '-0.02em' }}>
                    {activeMode.previewData.totalAmount}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3 mb-4">
                {activeMode.previewData.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-black/[0.02] border border-black/[0.03] hover:bg-black/[0.04] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-black">{item.title}</p>
                      <p className="text-xs text-black/50">{item.subtitle}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-0.5">
                      {item.amount && (
                        <span className="text-xs font-semibold text-black">{item.amount}</span>
                      )}
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                          item.statusType === 'success'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                            : item.statusType === 'warning'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
                            : 'bg-black/5 text-black/60'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer Note */}
              <div className="pt-3 border-t border-black/5 flex items-center justify-between text-xs text-black/70 font-medium">
                <span className="text-emerald-800">{activeMode.previewData.footerNote}</span>
                <span className="text-black/40 text-[11px]">Live Preview</span>
              </div>
            </div>
          </div>

          {/* Bottom 3 Capability Highlights Strip */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="flex items-center gap-2 p-3 rounded-xl bg-white/80 border border-black/5 shadow-xs">
              <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-black truncate">100% Offline</p>
                <p className="text-[11px] text-black/50 truncate">PWA Ready</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-xl bg-white/80 border border-black/5 shadow-xs">
              <Mic className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-black truncate">Voice NLP</p>
                <p className="text-[11px] text-black/50 truncate">Instant Parsing</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-xl bg-white/80 border border-black/5 shadow-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-black truncate">Zero Tracking</p>
                <p className="text-[11px] text-black/50 truncate">100% Private</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Large card with background video */}
        <div className="lg:col-span-5 relative rounded-3xl overflow-hidden min-h-[580px] shadow-sm flex flex-col justify-between">
          {/* Background Video */}
          <video
            autoPlay
            muted
            loop
            playsInline
            className="object-cover absolute inset-0 w-full h-full pointer-events-none"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_183428_ab5e672a-f608-4dcb-b319-f3e040f02e2d.mp4"
          />

          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-black/20 pointer-events-none" />

          {/* Overlay Content Top */}
          <div className="relative z-10 p-8 sm:p-10 flex flex-col items-start transition-all duration-300">
            {/* Mode Metric Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-emerald-800 text-xs font-semibold shadow-sm border border-black/5 mb-4">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{activeMode.badge}</span>
            </div>

            <h3
              className="text-3xl sm:text-4xl font-medium leading-tight mb-4 text-black"
              style={{ letterSpacing: '-0.03em' }}
            >
              {activeMode.title}
            </h3>

            <p className="text-black/70 text-base max-w-sm mb-6 leading-relaxed font-normal">
              {activeMode.description}
            </p>

            {/* Inline-flex link "Know more" with leading circular icon */}
            <button
              type="button"
              onClick={() => onExploreMode?.(activeMode.id)}
              className="group inline-flex items-center gap-3 text-black font-medium text-base hover:opacity-80 transition-all cursor-pointer focus:outline-none"
            >
              <span className="w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center group-hover:bg-white shadow-sm transition-all duration-200">
                <ArrowRight className="w-4 h-4 text-black transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
              <span>Know more</span>
            </button>
          </div>

          {/* Overlay Content Bottom: Live Status Pill */}
          <div className="relative z-10 p-8 pt-0">
            <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-black/5 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-semibold text-black">Finoryx Engine Ready</span>
              </div>
              <span className="text-xs text-black/60 font-medium">Autonomous Mode</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinoryxUseModesSection;
