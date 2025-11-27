import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for getting started",
    features: [
      "Basic expense tracking",
      "1 bank account",
      "1 recurring expense",
      "Simple dashboard",
      "Monthly summary",
    ],
    cta: "Start Free",
    popular: false,
  },
  {
    name: "Pro",
    price: "$4.99",
    period: "per month",
    description: "For serious budgeters",
    features: [
      "Everything in Free",
      "Unlimited accounts",
      "Unlimited recurring",
      "Voice input",
      "Advanced analytics",
      "PDF reports",
      "Offline mode",
    ],
    cta: "Go Pro",
    popular: true,
  },
  {
    name: "Premium AI",
    price: "$9.99",
    period: "per month",
    description: "AI-powered financial mastery",
    features: [
      "Everything in Pro",
      "AI financial advisor",
      "Predictive analytics",
      "Smart suggestions",
      "Custom insights",
      "Priority support",
    ],
    cta: "Get Premium",
    popular: false,
  },
  {
    name: "Family",
    price: "$14.99",
    period: "per month",
    description: "Perfect for households",
    features: [
      "Everything in Premium",
      "Up to 5 users",
      "Shared budgets",
      "Shared analytics",
      "Family reports",
    ],
    cta: "Start Family",
    popular: false,
  },
];

const PricingSection = () => {
  return (
    <section id="pricing" className="py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Simple, Transparent{" "}
            <span className="text-gradient">Pricing</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Start free and upgrade as you grow. No hidden fees, cancel anytime.
          </p>
        </div>

        {/* Pricing grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan, index) => (
            <PricingCard key={index} {...plan} />
          ))}
        </div>
      </div>
    </section>
  );
};

const PricingCard = ({
  name,
  price,
  period,
  description,
  features,
  cta,
  popular,
}: {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  popular: boolean;
}) => (
  <div
    className={`relative p-6 rounded-2xl border transition-all duration-300 hover:shadow-large ${
      popular
        ? "border-primary bg-primary/5 shadow-glow"
        : "border-border bg-card hover:border-primary/30"
    }`}
  >
    {popular && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold gradient-primary text-primary-foreground">
        Most Popular
      </div>
    )}

    <div className="text-center mb-6">
      <h3 className="font-display text-xl font-bold text-foreground mb-2">{name}</h3>
      <div className="mb-2">
        <span className="text-4xl font-bold font-display text-foreground">{price}</span>
        <span className="text-muted-foreground text-sm ml-1">/{period}</span>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>

    <ul className="space-y-3 mb-6">
      {features.map((feature, i) => (
        <li key={i} className="flex items-start gap-2 text-sm">
          <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <span className="text-muted-foreground">{feature}</span>
        </li>
      ))}
    </ul>

    <Link to="/signup">
      <Button
        variant={popular ? "hero" : "outline"}
        className="w-full"
      >
        {cta}
      </Button>
    </Link>
  </div>
);

export default PricingSection;
