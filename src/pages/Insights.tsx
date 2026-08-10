import { AppSidebar } from "@/components/layout/AppSidebar";
import { AIInsights } from "@/components/AIInsights";

const Insights = () => {
  return (
    <AppSidebar>
      <header className="glass border-b border-border safe-top">
        <div className="flex items-center justify-between p-4 container-mobile">
          <div>
            <h1 className="font-display text-responsive-xl font-bold text-foreground">
              AI Insights
            </h1>
            <p className="text-responsive-xs text-muted-foreground">
              Personalized financial recommendations
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-auto pb-20 md:pb-6">
        <AIInsights />
      </main>
    </AppSidebar>
  );
};

export default Insights;
