import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, TrendingUp, Shield } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 gradient-hero" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: "1.5s" }} />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto text-center stagger-children">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Finance Tracking</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight">
            Track Your Money{" "}
            <span className="text-gradient">Effortlessly</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered spending, budgeting, & investment assistant. Add expenses in 3 taps, 
            get smart insights, and take control of your finances — all in one beautiful app.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/signup">
              <Button variant="hero" size="xl" className="group">
                Start Free Today
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a href="#features">
              <Button variant="hero-outline" size="xl">
                See How It Works
              </Button>
            </a>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <span>Bank-grade encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>AI-powered insights</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Voice input support</span>
            </div>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="mt-16 max-w-5xl mx-auto animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <div className="relative">
            {/* Glow effect */}
            <div className="absolute -inset-4 gradient-primary opacity-20 blur-2xl rounded-3xl" />
            
            {/* Dashboard card */}
            <div className="relative glass-card p-6 sm:p-8 shadow-xl">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <StatCard label="Monthly Spent" value="$2,450" trend="-12%" positive />
                <StatCard label="Budget Left" value="$1,550" trend="38%" positive />
                <StatCard label="Investments" value="$8,240" trend="+5.2%" positive />
                <StatCard label="Savings Goal" value="72%" trend="+8%" positive />
              </div>
              
              {/* Mini chart placeholder */}
              <div className="h-32 bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl flex items-end justify-around px-4 pb-4">
                {[40, 65, 45, 80, 55, 70, 60].map((height, i) => (
                  <div
                    key={i}
                    className="w-8 rounded-t-lg gradient-primary opacity-80"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const StatCard = ({ 
  label, 
  value, 
  trend, 
  positive 
}: { 
  label: string; 
  value: string; 
  trend: string; 
  positive: boolean;
}) => (
  <div className="p-4 rounded-xl bg-secondary/50">
    <p className="text-xs text-muted-foreground mb-1">{label}</p>
    <p className="text-xl font-bold font-display text-foreground">{value}</p>
    <p className={`text-xs font-medium ${positive ? "text-success" : "text-destructive"}`}>
      {trend} vs last month
    </p>
  </div>
);

export default HeroSection;
