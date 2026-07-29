import { Mic, Plus, BarChart3, Bell, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: Plus,
    title: "Sign Up in 30 Seconds",
    description:
      "Create your free account with just email + password. No bank credentials. No credit card. No lengthy onboarding. Start tracking immediately.",
    detail: "Works on any device — browser, mobile, PWA installable",
  },
  {
    step: "02",
    icon: Mic,
    title: "Add Expenses Your Way",
    description:
      'Use voice: "₹500 lunch from SBI today", or tap the quick-add button with smart presets for your most common expenses.',
    detail: "Average entry time: under 4 seconds",
  },
  {
    step: "03",
    icon: BarChart3,
    title: "See Where Your Money Goes",
    description:
      "AI automatically categorizes everything. View category breakdowns, daily trends, and month-over-month comparisons in seconds.",
    detail: "Real-time dashboard, updated instantly",
  },
  {
    step: "04",
    icon: Bell,
    title: "Get Alerted Before You Overspend",
    description:
      "Set budget limits per category. Receive smart push notifications at 50%, 80%, and 100% so you never get surprised by your bank statement.",
    detail: "Smart notifications on all platforms",
  },
];

const HowItWorksSection = () => {
  return (
    <section
      id="how-it-works"
      className="py-24 lg:py-32 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-background pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-semibold mb-5 uppercase tracking-wider">
            Simple Process
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-5 leading-tight">
            Up and running in{" "}
            <span className="text-gradient">under 2 minutes</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            No bank linking. No complex setup. FinoRyx is designed to remove
            friction — not add it.
          </p>
        </div>

        {/* Steps */}
        <div className="relative max-w-5xl mx-auto">
          {/* Connecting line */}
          <div className="absolute left-8 lg:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/30 via-primary/20 to-transparent hidden sm:block lg:-translate-x-px" />

          <div className="space-y-10 lg:space-y-0">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 0;

              return (
                <div
                  key={step.step}
                  className={`relative flex flex-col lg:flex-row items-start lg:items-center gap-6 lg:gap-12 lg:py-8 ${
                    isEven ? "lg:flex-row" : "lg:flex-row-reverse"
                  }`}
                >
                  {/* Content side */}
                  <div className={`flex-1 ${isEven ? "lg:text-right" : "lg:text-left"}`}>
                    <div
                      className={`group p-7 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-large transition-all duration-300 ${
                        isEven ? "lg:mr-8" : "lg:ml-8"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-3 mb-4 ${
                          isEven ? "lg:flex-row-reverse" : ""
                        }`}
                      >
                        <span className="text-5xl font-bold font-display text-primary/20 group-hover:text-primary/40 transition-colors duration-300 leading-none">
                          {step.step}
                        </span>
                        <h3 className="font-display text-xl font-bold text-foreground">
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-muted-foreground leading-relaxed mb-3">
                        {step.description}
                      </p>
                      <p className="text-xs text-primary/80 font-medium flex items-center gap-1.5 flex-wrap">
                        <ArrowRight className="w-3 h-3" />
                        {step.detail}
                      </p>
                    </div>
                  </div>

                  {/* Center node */}
                  <div className="relative flex-shrink-0 z-10">
                    <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center shadow-glow ring-4 ring-background">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Spacer for even alignment */}
                  <div className="flex-1 hidden lg:block" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
