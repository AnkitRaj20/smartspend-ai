const getVoiceExpensePrompt = (text, categories, accounts) => `
Parse this expense text into structured data: "${text}"

Available categories: ${categories.map(c => c.name).join(", ")}
Available accounts: ${accounts.map(a => a.name).join(", ")}

Return JSON only:
{
  "amount": number,
  "description": "string",
  "category": "matching category name or null",
  "account": "matching account name or null",
  "date": "YYYY-MM-DD (today if not specified)"
}`;

const getReceiptOcrPrompt = () => `
Analyze this receipt image. Extract the data into the following strict JSON format. 
Return ONLY JSON, no markdown, no other text:
{
  "merchant_name": "string",
  "total_amount": number,
  "date": "YYYY-MM-DD",
  "category_guess": "string",
  "line_items": [
    { "item_name": "string", "price": number }
  ]
}`;

module.exports = {
  getVoiceExpensePrompt,
  getReceiptOcrPrompt
};
