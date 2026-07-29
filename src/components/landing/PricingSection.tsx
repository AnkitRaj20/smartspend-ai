import { Check, Zap, Crown, Users, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    period: "forever",
    description: "Perfect for getting started",
    icon: Sparkles,
    features: [
      "Up to 50 expenses/month",
      "2 bank accounts",
      "1 group (5 members)",
      "Basic reports",
      "Recurring expenses",
      "Mobile app access",
    ],
    cta: "Get Started Free",
    ctaVariant: "outline" as const,
    popular: false,
    href: "/signup",
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹299",
    period: "/month",
    description: "For serious budgeters",
    icon: Crown,
    features: [
      "1,000 expenses/month",
      "10 bank accounts",
      "5 groups (20 members each)",
      "Advanced analytics",
      "CSV & PDF export",
      "AI-powered insights",
      "Custom categories",
      "Priority email support",
    ],
    cta: "Start Pro",
    ctaVariant: "default" as const,
    popular: true,
    href: "/signup",
  },
  {
    id: "premium",
    name: "Premium",
    price: "₹599",
    period: "/month",
    description: "Unlimited everything",
    icon: Users,
    features: [
      "Unlimited expenses",
      "Unlimited bank accounts",
      "Unlimited groups",
      "Everything in Pro",
      "Priority chat support",
      "Multi-currency support",
      "Advanced analytics",
    ],
    cta: "Start Premium",
    ctaVariant: "outline" as const,
    popular: false,
    href: "/signup",
  },
];

const PricingSection = () => {
  return (
    <section id="pricing" className="py-24 lg:py-32 relative">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-5 uppercase tracking-wider">
            Simple Pricing
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-5 leading-tight">
            Start free.{" "}
            <span className="text-gradient">Upgrade when ready.</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            All pricing in Indian Rupees. Cancel anytime. No hidden fees.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col p-7 rounded-2xl border transition-all duration-300 hover:shadow-large ${
                  plan.popular
                    ? "bg-card border-primary/50 shadow-glow scale-[1.02]"
                    : "bg-card border-border hover:border-primary/30"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                    <span className="px-4 py-1.5 rounded-full gradient-primary text-white text-xs font-bold shadow-soft">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between mb-5">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      plan.popular ? "gradient-primary" : "bg-secondary"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${
                        plan.popular ? "text-white" : "text-primary"
                      }`}
                    />
                  </div>
                </div>

                <h3 className="font-display text-xl font-bold text-foreground mb-1">
                  {plan.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-5">
                  {plan.description}
                </p>

                <div className="mb-6">
                  <span className="text-4xl font-bold font-display text-foreground">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm ml-1">
                    {plan.period}
                  </span>
                </div>

                <ul className="space-y-3 flex-1 mb-7">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          plan.popular
                            ? "bg-primary/20"
                            : "bg-secondary"
                        }`}
                      >
                        <Check
                          className={`w-2.5 h-2.5 ${
                            plan.popular ? "text-primary" : "text-muted-foreground"
                          }`}
                        />
                      </div>
                      <span className="text-foreground/80">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link to={plan.href} className="block">
                  <Button
                    className={`w-full font-semibold group ${
                      plan.popular
                        ? "gradient-primary text-white border-0 hover:shadow-glow hover:scale-[1.02] transition-all duration-200"
                        : ""
                    }`}
                    variant={plan.popular ? "default" : plan.ctaVariant}
                  >
                    {plan.cta}
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          All plans include a <strong className="text-foreground">14-day money-back guarantee</strong>. Payments via Razorpay — UPI, Cards, Net Banking.
        </p>
      </div>
    </section>
  );
};

export default PricingSection;
