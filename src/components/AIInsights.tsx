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
    <Card className="gradient-primary text-primary-foreground">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          AI Financial Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.insights.map((insight, idx) => (
          <div key={idx} className="p-3 rounded-lg bg-white/10 backdrop-blur-sm">
            <p className="text-sm">{insight}</p>
          </div>
        ))}
        {insights.advice && (
          <div className="p-3 rounded-lg bg-white/20 backdrop-blur-sm border border-white/30">
            <p className="text-sm font-medium">💡 {insights.advice}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
