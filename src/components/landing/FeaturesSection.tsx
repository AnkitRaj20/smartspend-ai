import {
  Mic,
  Zap,
  PieChart,
  Repeat,
  Building2,
  Target,
  Bell,
  Brain,
  TrendingUp,
  Users,
  ArrowUpRight,
  Download,
  Shield,
} from "lucide-react";

const FEATURES = [
  {
    icon: Mic,
    title: "Voice Expense Input",
    description:
      'Just say "₹800 petrol from HDFC yesterday" — AI extracts the amount, category, account and date automatically. Zero typing needed.',
    tag: "AI-Powered",
    tagColor: "bg-primary/15 text-primary",
    highlight: true,
  },
  {
    icon: Zap,
    title: "3-Tap Expense Logging",
    description:
      "Add any expense in under 5 seconds with smart shortcuts, favorite buttons, and pre-filled recent patterns.",
    tag: "Fast",
    tagColor: "bg-accent/15 text-accent",
  },
  {
    icon: Repeat,
    title: "Smart Recurring Tracking",
    description:
      "Netflix, EMIs, rent — set them once. FinoRyx auto-tracks daily, weekly, monthly or custom recurring expenses without reminders.",
    tag: "Automation",
    tagColor: "bg-success/15 text-success",
  },
  {
    icon: Building2,
    title: "Multi-Account Management",
    description:
      "Link HDFC, SBI, ICICI, Paytm or any account. Track balances and expenses across all your banks in one unified view.",
    tag: "Banking",
    tagColor: "bg-info/15 text-info",
  },
  {
    icon: Target,
    title: "Budget Limits & Goals",
    description:
      "Set weekly or monthly limits per category. Color-coded progress bars turn red before you overspend — not after.",
    tag: "Control",
    tagColor: "bg-warning/15 text-warning",
  },
  {
    icon: Bell,
    title: "Smart Budget Alerts",
    description:
      "Push notifications at 50%, 80%, and 100% of your budget with actionable spending breakdowns on your phone.",
    tag: "Alerts",
    tagColor: "bg-destructive/15 text-destructive",
  },
  // {
  //   icon: Brain,
  //   title: "AI Financial Advisor",
  //   description:
  //     "Get personalized investment advice based on your role, income, and real spending patterns. Powered by GPT-4.",
  //   tag: "AI Advisor",
  //   tagColor: "bg-primary/15 text-primary",
  // },
  // {
  //   icon: TrendingUp,
  //   title: "Investment Portfolio",
  //   description:
  //     "Track SIPs, mutual funds, gold, FDs, PPF and custom investments. See your net worth grow in real-time.",
  //   tag: "Wealth",
  //   tagColor: "bg-success/15 text-success",
  // },
  {
    icon: Users,
    title: "Group Expense Splits",
    description:
      "Split trips, flatmate bills, or team meals fairly. Automated settlement calculations with payment reminders.",
    tag: "Groups",
    tagColor: "bg-accent/15 text-accent",
  },
  {
    icon: PieChart,
    title: "Rich Analytics Dashboard",
    description:
      "Beautiful charts, category breakdowns, month-over-month trends, and insight reports — all visual, all clear.",
    tag: "Analytics",
    tagColor: "bg-info/15 text-info",
  },
  {
    icon: Download,
    title: "CSV & PDF Export",
    description:
      "Export any date range for tax filing, CA audits, or personal records. One click, fully formatted reports.",
    tag: "Pro",
    tagColor: "bg-warning/15 text-warning",
  },
  {
    icon: Shield,
    title: "Bank-Grade Security",
    description:
      "End-to-end encryption, zero data selling, no bank credentials stored. Your financial data stays yours.",
    tag: "Security",
    tagColor: "bg-success/15 text-success",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 lg:py-32 relative overflow-hidden">
      {/* Subtle background */}
      <div className="absolute inset-0 bg-secondary/20 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-5 uppercase tracking-wider">
            Everything Included
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-5 leading-tight">
            Every feature you need to{" "}
            <span className="text-gradient">master your money</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            No bloat. No subscriptions for basic features. No learning curve.
            Every tool built for real life — not a finance textbook.
          </p>
        </div>

        {/* Highlighted feature (full-width) */}
        <div className="mb-5">
          <FeatureCard feature={FEATURES[0]} fullWidth />
        </div>

        {/* 3-col grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.slice(1).map((feature, i) => (
            <FeatureCard key={i} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
};

const FeatureCard = ({
  feature,
  fullWidth = false,
}: {
  feature: (typeof FEATURES)[0];
  fullWidth?: boolean;
}) => {
  const Icon = feature.icon;

  if (fullWidth) {
    return (
      <div className="group relative p-7 sm:p-9 rounded-2xl bg-card border border-border hover:border-primary/40 transition-all duration-300 hover:shadow-large overflow-hidden">
        {/* Glow on hover */}
        <div className="absolute inset-0 gradient-primary opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-7 relative z-10">
          <div className="flex-shrink-0">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
              <Icon className="w-8 h-8 text-white" />
            </div>
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${feature.tagColor}`}>
                {feature.tag}
              </span>
              <h3 className="font-display text-2xl font-bold text-foreground">
                {feature.title}
              </h3>
            </div>
            <p className="text-muted-foreground leading-relaxed text-base max-w-2xl">
              {feature.description}
            </p>
          </div>

          <div className="flex-shrink-0 hidden lg:flex">
            <ArrowUpRight className="w-6 h-6 text-muted-foreground/40 group-hover:text-primary group-hover:scale-110 transition-all duration-300" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-large transition-all duration-300 overflow-hidden">
      <div className="absolute inset-0 gradient-primary opacity-0 group-hover:opacity-[0.025] transition-opacity duration-500" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-soft">
            <Icon className="w-6 h-6 text-white" />
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${feature.tagColor}`}>
            {feature.tag}
          </span>
        </div>
        <h3 className="font-display text-lg font-semibold text-foreground mb-2">
          {feature.title}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {feature.description}
        </p>
      </div>
    </div>
  );
};

export default FeaturesSection;
