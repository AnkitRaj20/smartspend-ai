const { GoogleGenerativeAI } = require("@google/generative-ai");

const generateInsights = async (expenses, budgetData, categoryData) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    console.warn("Gemini API key not configured. Using fallback insights.");
    return generateFallbackInsights(expenses, budgetData, categoryData);
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const prompt = `Analyze this financial data and provide 3-4 concise insights:
    
Monthly Spent: ₹${budgetData.monthlySpent.toFixed(2)}
Budget Limit: ₹${budgetData.monthlyLimit}
Total Transactions: ${expenses.length}
Top Categories: ${categoryData.map(c => `${c.name}: ₹${c.amount.toFixed(2)}`).join(", ")}

Provide actionable advice in JSON format:
{
  "insights": ["insight1", "insight2", "insight3"],
  "advice": "one key recommendation"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : generateFallbackInsights(expenses, budgetData, categoryData);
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
