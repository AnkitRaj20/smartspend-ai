const { GoogleGenerativeAI } = require("@google/generative-ai");
const { getVoiceExpensePrompt, getReceiptOcrPrompt } = require("../prompts/expensePrompts");

const parseExpenseText = async (text, categories, accounts) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return parseFallback(text);
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const prompt = getVoiceExpensePrompt(text, categories, accounts);

    const result = await model.generateContent(prompt);
    const text_response = result.response.text();
    const jsonMatch = text_response.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : parseFallback(text);
  } catch (error) {
    console.error("Parse expense error:", error.message);
    return parseFallback(text);
  }
};

const parseReceiptImage = async (base64Image) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error("GEMINI_API_KEY is required for receipt scanning");
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const prompt = getReceiptOcrPrompt();
    
    // Determine mimeType from base64 string prefix or default to jpeg
    let mimeType = "image/jpeg";
    let data = base64Image;
    if (base64Image.startsWith('data:')) {
      mimeType = base64Image.split(';')[0].split(':')[1];
      data = base64Image.split(',')[1];
    }

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data,
          mimeType
        }
      }
    ]);

    const text_response = result.response.text();
    const jsonMatch = text_response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse receipt JSON");
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Receipt OCR error:", error.message);
    throw new Error("Failed to scan receipt. Please try again or add manually.");
  }
};

const parseFallback = (text) => {
  const amountMatch = text.match(/(\d+)/);
  const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;
  
  const words = text.toLowerCase().split(/\s+/);
  const description = words.filter(w => !w.match(/^\d+$/) && !['from', 'yesterday', 'today'].includes(w)).join(' ') || 'Expense';
  
  const today = new Date();
  const date = text.toLowerCase().includes('yesterday') 
    ? new Date(today.setDate(today.getDate() - 1)).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];

  return { amount, description, category: null, account: null, date };
};

module.exports = { parseExpenseText, parseReceiptImage };
