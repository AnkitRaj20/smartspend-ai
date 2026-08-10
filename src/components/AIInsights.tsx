import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Loader2 } from "lucide-react";
import apiClient from "@/services/api";

export const AIInsights = () => {
  const [insights, setInsights] = useState<{ insights: string[]; advice: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/ai/insights");
      if (response.data.success) {
        setInsights(response.data.data);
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

  if (!insights || insights.insights.length === 0) return null;

  return (
    <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/10 rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="p-6">
        <h3 className="flex items-center gap-2 text-xl font-semibold mb-4 text-foreground font-display">
          <Sparkles className="w-5 h-5 text-primary" />
          AI Financial Insights
        </h3>
        <div className="space-y-3">
          {insights.insights.map((insight, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              <p className="text-sm text-foreground">{insight}</p>
            </div>
          ))}
          {insights.advice && (
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400">
                <span className="text-primary mr-1">💡</span> {insights.advice}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
