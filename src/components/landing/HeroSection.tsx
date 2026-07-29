import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Zap,
  Star,
  TrendingUp,
  BarChart3,
  Mic,
} from "lucide-react";

const STATS = [
  { value: "10K+", label: "Active Users" },
  { value: "₹50Cr+", label: "Tracked Monthly" },
  { value: "99.9%", label: "Uptime" },
  { value: "4.9★", label: "App Rating" },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, label: "Bank-Grade Encryption" },
  { icon: Zap, label: "Real-time Sync" },
  { icon: Sparkles, label: "AI-Powered" },
];

const HeroSection = () => {
  return (
    <section
      className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden"
      aria-label="Hero"
    >
      {/* Layered dark radial background */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-0 hero-gradient-mesh" />

      {/* Ambient glow orbs */}
      <div className="absolute top-1/4 left-1/6 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[100px] animate-pulse-soft pointer-events-none" />
      <div
        className="absolute bottom-1/3 right-1/6 w-[400px] h-[400px] bg-accent/8 rounded-full blur-[100px] animate-pulse-soft pointer-events-none"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="absolute top-2/3 left-1/2 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px] animate-pulse-soft pointer-events-none"
        style={{ animationDelay: "4s" }}
      />

      {/* Subtle grid overlay */}
      <div className="absolute inset-0 hero-grid-overlay pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Top announcement badge */}
          <div className="flex justify-center mb-8 animate-slide-up" style={{ animationDelay: "0.05s" }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/25 text-primary text-sm font-medium backdrop-blur-sm hover:bg-primary/15 transition-colors cursor-default">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0" />
              <span>Introducing AI-Powered Voice Expense Entry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Main headline */}
          <div className="text-center mb-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-foreground leading-[1.05] tracking-tight mb-2">
              Your Money,{" "}
              <br className="hidden sm:block" />
              <span className="text-gradient">Finally Organized</span>
            </h1>
          </div>

          {/* Sub-headline */}
          <p
            className="text-center text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up"
            style={{ animationDelay: "0.2s" }}
          >
            FinoRyx is the AI-native finance platform built for Indians — track
            expenses by voice, manage group splits, analyze investments, and hit
            your savings goals without lifting a finger.
          </p>

          {/* CTA Buttons */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14 animate-slide-up"
            style={{ animationDelay: "0.3s" }}
          >
            <Link to="/signup">
              <Button
                size="lg"
                className="gradient-primary text-white border-0 font-bold text-base px-8 py-6 h-auto rounded-xl shadow-glow hover:shadow-[0_0_60px_hsl(160_84%_39%/0.5)] hover:scale-[1.03] transition-all duration-300 group"
              >
                Start Free — No Card Needed
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                size="lg"
                variant="outline"
                className="font-semibold text-base px-8 py-6 h-auto rounded-xl border-border/60 hover:border-primary/40 hover:bg-secondary/50 transition-all duration-300"
              >
                See How It Works
              </Button>
            </a>
          </div>

          {/* Trust badges */}
          <div
            className="flex flex-wrap items-center justify-center gap-6 mb-16 animate-slide-up"
            style={{ animationDelay: "0.35s" }}
          >
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* Dashboard preview card */}
          <div
            className="relative animate-slide-up"
            style={{ animationDelay: "0.45s" }}
          >
            {/* Outer glow */}
            <div className="absolute -inset-6 gradient-primary opacity-15 blur-3xl rounded-3xl pointer-events-none" />

            <div className="relative rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md overflow-hidden shadow-2xl">
              {/* Fake browser bar */}
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border/50 bg-secondary/30">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-destructive/60" />
                  <span className="w-3 h-3 rounded-full bg-warning/60" />
                  <span className="w-3 h-3 rounded-full bg-success/60" />
                </div>
                <div className="flex-1 mx-4">
                  <div className="h-5 bg-secondary/60 rounded-md w-48 mx-auto flex items-center justify-center">
                    <span className="text-xs text-muted-foreground font-mono">app.finoryx.com/dashboard</span>
                  </div>
                </div>
              </div>

              {/* Dashboard content */}
              <div className="p-5 sm:p-7">
                {/* Stats row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                  {[
                    { label: "Monthly Spent", value: "₹24,580", change: "-12%", up: true },
                    { label: "Budget Remaining", value: "₹15,420", change: "38% left", up: true },
                    { label: "Investments", value: "₹82,400", change: "+5.2%", up: true },
                    { label: "Savings Goal", value: "72%", change: "+8%", up: true },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-4 rounded-xl bg-secondary/40 border border-border/30 hover:border-primary/20 transition-colors"
                    >
                      <p className="text-xs text-muted-foreground mb-1 font-medium">{stat.label}</p>
                      <p className="text-xl font-bold font-display text-foreground">{stat.value}</p>
                      <p className="text-xs mt-1 text-success font-medium">{stat.change} vs last month</p>
                    </div>
                  ))}
                </div>

                {/* Chart area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  {/* Bar chart */}
                  <div className="lg:col-span-2 h-36 bg-secondary/20 rounded-xl p-4 border border-border/30">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5 text-primary" />
                        Spending Trend
                      </span>
                      <span className="text-xs text-muted-foreground">Last 7 days</span>
                    </div>
                    <div className="flex items-end justify-around h-16 gap-1.5">
                      {[55, 38, 72, 45, 88, 62, 50].map((h, i) => (
                        <div key={i} className="flex-1 relative group">
                          <div
                            className="w-full rounded-t-md gradient-primary opacity-80 group-hover:opacity-100 transition-opacity"
                            style={{ height: `${h}%` }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-around mt-1">
                      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                        <span key={i} className="text-[10px] text-muted-foreground flex-1 text-center">{d}</span>
                      ))}
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="h-36 bg-secondary/20 rounded-xl p-4 border border-border/30">
                    <p className="text-xs font-semibold text-foreground mb-3">Top Categories</p>
                    <div className="space-y-2">
                      {[
                        { name: "Food", pct: 35, color: "bg-primary" },
                        { name: "Transport", pct: 22, color: "bg-accent" },
                        { name: "Shopping", pct: 18, color: "bg-warning" },
                      ].map((cat) => (
                        <div key={cat.name}>
                          <div className="flex justify-between text-[11px] mb-0.5">
                            <span className="text-muted-foreground">{cat.name}</span>
                            <span className="text-foreground font-medium">{cat.pct}%</span>
                          </div>
                          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div
                              className={`h-full ${cat.color} rounded-full transition-all`}
                              style={{ width: `${cat.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating chips */}
            <div className="absolute -left-4 top-20 hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border/60 shadow-large backdrop-blur-sm animate-float">
              <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                <Mic className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">Voice Added</p>
                <p className="text-[11px] text-muted-foreground">₹450 dinner yesterday</p>
              </div>
            </div>

            <div
              className="absolute -right-4 top-28 hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border/60 shadow-large backdrop-blur-sm animate-float"
              style={{ animationDelay: "1.5s" }}
            >
              <div className="w-8 h-8 bg-success/15 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-success" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">Budget Safe</p>
                <p className="text-[11px] text-muted-foreground">Under by ₹2,800 🎉</p>
              </div>
            </div>

            <div
              className="absolute -right-2 bottom-16 hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border/60 shadow-large backdrop-blur-sm animate-float"
              style={{ animationDelay: "3s" }}
            >
              <div className="w-8 h-8 bg-warning/15 rounded-lg flex items-center justify-center">
                <Star className="w-4 h-4 text-warning fill-warning" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">AI Insight</p>
                <p className="text-[11px] text-muted-foreground">Save ₹3K on food this month</p>
              </div>
            </div>
          </div>

          {/* Social proof stats row */}
          <div
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-14 animate-slide-up"
            style={{ animationDelay: "0.55s" }}
          >
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center p-5 rounded-xl bg-secondary/20 border border-border/30">
                <p className="text-2xl sm:text-3xl font-bold font-display text-foreground mb-1">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
