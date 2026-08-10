import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Lock } from "lucide-react";
import apiClient from "@/services/api";

interface AIInsightsData {
  isLocked?: boolean;
  message?: string;
  insights: string[];
  advice: string;
}

export const AIInsights = () => {
  const [insightsData, setInsightsData] = useState<AIInsightsData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/ai/insights");
      if (response.data.success) {
        setInsightsData(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch AI insights:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (!insightsData) return null;

  if (insightsData.isLocked) {
    return (
      <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/10 rounded-[24px] overflow-hidden shadow-sm relative group">
        <div className="p-8 flex flex-col items-center justify-center text-center space-y-4 relative z-10">
          <div className="w-12 h-12 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center mb-2">
            <Lock className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-foreground font-display mb-2">
              Deep AI Financial Advisor
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
              {insightsData.message || "Upgrade to get personalized, actionable insights powered by our 20-year experienced AI financial coach."}
            </p>
          </div>
          <Link to="/pricing">
            <Button className="mt-4 rounded-full px-6 shadow-sm hover:shadow-md transition-shadow">
              Upgrade to Premium
            </Button>
          </Link>
        </div>
        {/* Decorative blur effect */}
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-primary/10 blur-3xl rounded-full pointer-events-none"></div>
      </div>
    );
  }

  if (!insightsData.insights || insightsData.insights.length === 0) return null;

  return (
    <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/10 rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="flex items-center gap-2 text-xl font-semibold text-foreground font-display">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Financial Advisor
          </h3>
          <span className="text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Premium
          </span>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insightsData.insights.map((insight, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                <p className="text-sm text-foreground/90 leading-relaxed font-medium">{insight}</p>
              </div>
            ))}
          </div>
          {insightsData.advice && (
            <div className="mt-6 p-5 rounded-2xl bg-primary/5 border border-primary/20">
              <div className="flex items-start gap-3">
                <div className="text-xl">💡</div>
                <div>
                  <h4 className="text-sm font-semibold text-primary mb-1">Coach's Recommendation</h4>
                  <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400 leading-relaxed">
                    {insightsData.advice}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
