const { query } = require("../config/database");
const { parseExpenseText, parseReceiptImage } = require("../services/expenseParserService");

const parseExpense = async (req, res, next) => {
  try {
    const { text } = req.body;
    const userId = req.user.id;

    if (!text) {
      return res.status(400).json({ success: false, message: "Text is required" });
    }

    const [categoriesResult, accountsResult] = await Promise.all([
      query("SELECT id, name FROM categories WHERE user_id = $1", [userId]),
      query("SELECT id, name FROM bank_accounts WHERE user_id = $1", [userId])
    ]);

    const parsed = await parseExpenseText(text, categoriesResult.rows, accountsResult.rows, userId);

    const categoryId = categoriesResult.rows.find(
      c => c.name.toLowerCase() === parsed.category?.toLowerCase()
    )?.id;

    const accountId = accountsResult.rows.find(
      a => a.name.toLowerCase().includes(parsed.account?.toLowerCase() || "")
    )?.id;

    res.json({
      success: true,
      data: {
        amount: parsed.amount,
        description: parsed.description,
        category_id: categoryId || null,
        bank_account_id: accountId || null,
        date: parsed.date
      }
    });
  } catch (error) {
    next(error);
  }
};

const scanReceipt = async (req, res, next) => {
  try {
    const { image } = req.body;
    const userId = req.user.id;
    
    if (!image) {
      return res.status(400).json({ success: false, message: "Base64 image is required" });
    }

    const parsed = await parseReceiptImage(image, userId);

    res.json({
      success: true,
      data: parsed // { merchant_name, total_amount, date, line_items, category_guess }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { parseExpense, scanReceipt };
