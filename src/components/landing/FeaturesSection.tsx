import { 
  Zap, 
  Mic, 
  PieChart, 
  Repeat, 
  Building2, 
  Target, 
  Bell, 
  Brain,
  TrendingUp
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Ultra-Fast Input",
    description: "Add expenses in 1-3 taps with smart shortcuts and favorite expense buttons.",
  },
  {
    icon: Mic,
    title: "Voice Commands",
    description: "Say '800 petrol from HDFC yesterday' and AI extracts everything automatically.",
  },
  {
    icon: Repeat,
    title: "Smart Recurring",
    description: "Set up daily, weekly, monthly or custom recurring expenses that auto-track.",
  },
  {
    icon: Building2,
    title: "Multiple Accounts",
    description: "Track expenses across all your bank accounts with automatic balance updates.",
  },
  {
    icon: Target,
    title: "Budget Limits",
    description: "Set weekly, monthly or custom limits with color-coded visual progress bars.",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description: "Get notified at 50%, 80%, and 100% of your budget with detailed reports.",
  },
  {
    icon: Brain,
    title: "AI Advisor",
    description: "Get personalized investment advice based on your role and spending patterns.",
  },
  {
    icon: TrendingUp,
    title: "Investment Tracking",
    description: "Track SIPs, mutual funds, gold, FDs, and custom investments in one place.",
  },
  {
    icon: PieChart,
    title: "Rich Analytics",
    description: "Beautiful charts showing category breakdown, trends, and insights.",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Everything You Need to{" "}
            <span className="text-gradient">Master Your Money</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Powerful features designed for lazy users who want effortless expense tracking.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

const FeatureCard = ({ 
  icon: Icon, 
  title, 
  description, 
  index 
}: { 
  icon: React.ElementType; 
  title: string; 
  description: string; 
  index: number;
}) => (
  <div 
    className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-large transition-all duration-300"
    style={{ animationDelay: `${index * 0.1}s` }}
  >
    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
      <Icon className="w-6 h-6 text-primary-foreground" />
    </div>
    <h3 className="font-display text-lg font-semibold text-foreground mb-2">
      {title}
    </h3>
    <p className="text-muted-foreground text-sm leading-relaxed">
      {description}
    </p>
  </div>
);

export default FeaturesSection;
