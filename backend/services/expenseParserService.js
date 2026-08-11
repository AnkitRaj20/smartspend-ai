const { GoogleGenerativeAI } = require("@google/generative-ai");
const { getVoiceExpensePrompt, getReceiptOcrPrompt } = require("../prompts/expensePrompts");
const { query } = require("../config/database");
const pdfParse = require("pdf-parse");

const logAiUsage = async (userId, taskType, inputTokens, outputTokens, status, errorMessage) => {
  if (!userId) return;
  try {
    await query(
      `INSERT INTO ai_usage_logs (user_id, task_type, input_tokens, output_tokens, status, error_message)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, taskType, inputTokens || 0, outputTokens || 0, status, errorMessage || null]
    );
  } catch (error) {
    console.error("Failed to log AI usage:", error.message);
  }
};

const handleGeminiError = (error, userId, taskType) => {
  logAiUsage(userId, taskType, 0, 0, "error", error.message);
  console.error(`Gemini Error (${taskType}):`, error.message);

  if (error.status === 429 || error.message.toLowerCase().includes("quota") || error.message.toLowerCase().includes("exhausted") || error.message.toLowerCase().includes("too many requests")) {
    throw new Error("Currently we are facing high demand, so free users cannot use it right now. Try later.");
  }
  throw new Error("Failed to process request with AI. Please try again or add manually.");
};

const parseExpenseText = async (text, categories, accounts, userId) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return parseFallback(text);
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const prompt = getVoiceExpensePrompt(text, categories, accounts);

    const result = await model.generateContent(prompt);
    
    const usage = result.response.usageMetadata || {};
    logAiUsage(userId, 'voice_expense', usage.promptTokenCount, usage.candidatesTokenCount, 'success', null);

    const text_response = result.response.text();
    const jsonMatch = text_response.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : parseFallback(text);
  } catch (error) {
    console.error("Parse expense error:", error.message);
    logAiUsage(userId, 'voice_expense', 0, 0, 'error', error.message);
    return parseFallback(text); // Fallback instead of throwing for voice
  }
};

const parseReceiptImage = async (base64Image, userId) => {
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

    if (mimeType === 'application/pdf') {
      try {
        const pdfBuffer = Buffer.from(data, 'base64');
        const pdfData = await pdfParse(pdfBuffer);
        if (pdfData.numpages > 5) {
          throw new Error(`PDF exceeds maximum allowed pages (5). This PDF has ${pdfData.numpages} pages.`);
        }
      } catch (pdfError) {
        if (pdfError.message.includes("exceeds maximum allowed pages")) {
          throw pdfError;
        }
        console.warn("PDF Parse error (bypassing page limit check):", pdfError.message);
        // Continue and let Gemini attempt to parse it
      }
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

    const usage = result.response.usageMetadata || {};
    logAiUsage(userId, 'receipt_scan', usage.promptTokenCount, usage.candidatesTokenCount, 'success', null);

    const text_response = result.response.text();
    const jsonMatch = text_response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      const err = new Error("Could not parse receipt JSON from AI response.");
      logAiUsage(userId, 'receipt_scan', usage.promptTokenCount, usage.candidatesTokenCount, 'error', err.message);
      throw new Error("Failed to parse receipt correctly. Please try again.");
    }
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    if (error.message.includes("PDF exceeds maximum allowed pages") || error.message.includes("Failed to parse receipt correctly") || error.message.includes("Failed to read PDF file")) {
      logAiUsage(userId, 'receipt_scan', 0, 0, 'error', error.message);
      throw error;
    }
    return handleGeminiError(error, userId, 'receipt_scan');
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
