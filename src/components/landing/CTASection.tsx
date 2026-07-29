import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const CTASection = () => {
  return (
    <section className="py-16 sm:py-24 relative overflow-hidden">
      {/* Dark gradient background */}
      <div className="absolute inset-0 bg-background pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      {/* Glowing orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Card */}
          <div className="relative px-6 py-12 sm:px-12 sm:py-16 rounded-[2rem] border border-primary/20 bg-card/80 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Inner glow */}
            <div className="absolute inset-0 gradient-primary opacity-[0.03] pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

            <div className="relative z-10 lg:w-3/5 text-center lg:text-left">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
                Ready to take control of your{" "}
                <span className="text-gradient">finances?</span>
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                Join thousands of users tracking their money effortlessly. Start free today, no credit card required.
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 lg:w-2/5 justify-end">
              <Link to="/login" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="font-semibold text-base px-6 py-6 h-auto rounded-xl border-border/80 hover:border-primary/40 hover:bg-primary/5 transition-all duration-300 w-full sm:w-auto"
                >
                  Sign In
                </Button>
              </Link>
              <Link to="/signup" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="gradient-primary text-white border-0 font-bold text-base px-8 py-6 h-auto rounded-xl shadow-glow hover:shadow-[0_0_60px_hsl(160_84%_39%/0.6)] hover:scale-[1.02] transition-all duration-300 group w-full sm:w-auto"
                >
                  Get Started Free
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
