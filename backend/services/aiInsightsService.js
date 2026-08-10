const { GoogleGenerativeAI } = require("@google/generative-ai");
const { query } = require("../config/database");

const generateInsights = async (userId, userPlan, expenses, budgetData, categoryData) => {
  // Free users do not get AI insights
  if (userPlan === 'free') {
    return {
      isLocked: true,
      message: "AI Financial Insights are exclusively available to Premium and Pro users.",
      insights: [],
      advice: ""
    };
  }

  // Check cache for existing insights from the last 24 hours
  const cacheResult = await query(
    `SELECT insights_json FROM ai_insights_cache 
     WHERE user_id = $1 AND created_at > NOW() - INTERVAL '24 hours' 
     ORDER BY created_at DESC LIMIT 1`,
    [userId]
  );

  if (cacheResult.rows.length > 0) {
    return cacheResult.rows[0].insights_json;
  }

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    console.warn("Gemini API key not configured. Using fallback insights.");
    return generateFallbackInsights(expenses, budgetData, categoryData);
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const prompt = `You are an elite, highly analytical financial coach with 20 years of experience managing personal wealth. 
Analyze the user's spending habits based on the following data.
DO NOT state obvious facts they can see on the dashboard.
INSTEAD, look for hidden patterns, anomalies, or cash flow pacing issues.
CRITICAL: Do NOT generate duplicate insights. Each insight must address a completely different aspect of their finances. Keep insights concise (max 2 sentences).

Monthly Spent: ₹${budgetData.monthlySpent.toFixed(2)}
Budget Limit: ₹${budgetData.monthlyLimit}
Total Transactions: ${expenses.length}
Top Categories: ${categoryData.map(c => `${c.name}: ₹${c.amount.toFixed(2)}`).join(", ")}
Recent Transactions: ${expenses.slice(0, 15).map(e => `${e.description || e.title || 'Unknown'} (₹${parseFloat(e.amount).toFixed(2)})`).join(", ")}

Provide actionable advice in JSON format EXACTLY like this:
{
  "insights": [
    "Insight 1 (e.g. Behavioral pattern or forecasting)", 
    "Insight 2 (e.g. Specific spending anomaly)", 
    "Insight 3 (e.g. Pacing against budget limit)"
  ],
  "advice": "One strict, encouraging, and highly specific recommendation to improve their financial health."
}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 }
    });
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const generatedInsights = JSON.parse(jsonMatch[0]);
      generatedInsights.isLocked = false;
      
      // Save to cache
      await query(
        `INSERT INTO ai_insights_cache (user_id, insights_json) VALUES ($1, $2)`,
        [userId, JSON.stringify(generatedInsights)]
      );
      
      return generatedInsights;
    } else {
      return generateFallbackInsights(expenses, budgetData, categoryData);
    }
  } catch (error) {
    console.error("AI Insights Error:", error.message);
    return generateFallbackInsights(expenses, budgetData, categoryData);
  }
};

const generateFallbackInsights = (expenses, budgetData, categoryData) => {
  const insights = [];
  const { monthlySpent, monthlyLimit } = budgetData;
  const budgetPercent = (monthlySpent / monthlyLimit) * 100;

  if (budgetPercent > 90) {
    insights.push(`You've used ${budgetPercent.toFixed(0)}% of your monthly budget. Consider reducing discretionary spending.`);
  } else if (budgetPercent > 70) {
    insights.push(`You're at ${budgetPercent.toFixed(0)}% of your budget with ₹${(monthlyLimit - monthlySpent).toFixed(2)} remaining.`);
  } else {
    insights.push(`Great job! You've only spent ${budgetPercent.toFixed(0)}% of your budget this month.`);
  }

  if (categoryData.length > 0) {
    const topCategory = categoryData[0];
    const topPercent = ((topCategory.amount / monthlySpent) * 100).toFixed(0);
    insights.push(`${topCategory.name} is your top expense at ₹${topCategory.amount.toFixed(2)} (${topPercent}% of spending).`);
  }

  if (expenses.length > 0) {
    insights.push(`You've logged ${expenses.length} transactions this month. Keep tracking to identify savings opportunities.`);
  }

  const advice = budgetPercent > 80 
    ? "Focus on essential expenses and postpone non-urgent purchases to stay within budget."
    : "Continue your current spending habits and consider increasing your savings rate.";

  return { insights, advice };
};

module.exports = { generateInsights };
