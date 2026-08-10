const { query } = require("../config/database");
const { generateInsights } = require("../services/aiInsightsService");

const getAIInsights = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get current month expenses
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(now.getTime() + istOffset);
    const year = istDate.getUTCFullYear();
    const month = istDate.getUTCMonth();
    const startOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const endOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const expensesResult = await query(
      `SELECT e.*, c.name as category_name 
       FROM expenses e 
       LEFT JOIN categories c ON c.id = e.category_id 
       WHERE e.user_id = $1 AND e.date >= $2 AND e.date <= $3 AND (e.type IS NULL OR e.type = 'expense')`,
      [userId, startOfMonth, endOfMonth]
    );

    const budgetResult = await query(
      "SELECT monthly_limit FROM budget_limits WHERE user_id = $1",
      [userId]
    );

    const expenses = expensesResult.rows;
    const monthlySpent = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const monthlyLimit = budgetResult.rows[0]?.monthly_limit || 4000;

    const categoryTotals = expenses.reduce((acc, e) => {
      const name = e.category_name || "Uncategorized";
      acc[name] = (acc[name] || 0) + parseFloat(e.amount);
      return acc;
    }, {});

    const categoryData = Object.entries(categoryTotals)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const profileResult = await query("SELECT plan FROM profiles WHERE id = $1", [userId]);
    const userPlan = profileResult.rows[0]?.plan || 'free';

    const insights = await generateInsights(userId, userPlan, expenses, { monthlySpent, monthlyLimit }, categoryData);

    console.log("insights", insights)

    res.json({ success: true, data: insights });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAIInsights };
