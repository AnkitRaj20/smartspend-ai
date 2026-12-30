const { query } = require("../config/database");

const MONTHS = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

const INVESTMENT_KEYWORDS = [
  "groww", "zerodha", "coin by zerodha", "kuvera", "indmoney", "angel one",
  "upstox", "paytm money", "et money", "cams", "kfintech", "mfcentral",
  "units allocated", "sip installment", "systematic investment", "mutual fund allotment",
  "folio no", "nav:",
];

const REFUND_KEYWORDS = [
  "refund processed", "refund initiated", "return request processed",
  "refund amount", "credited back", "cashback credited", "reversal of",
];

const NOISE_KEYWORDS = [
  "one time password", "otp is", "verification code", "security code",
  "login alert", "password reset", "smartstatement", "e-statement",
  "statement is password", "bill is due", "payment reminder", "due on",
  "recharge reminder", "unsubscribe", "promotional",
];

/**
 * Strip HTML tags to plain text when only HTML body is provided.
 */
const htmlToText = (html = "") => {
  return String(html)
    .replace(/<head[\s\S]*?<\/head>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>|<\/div>|<\/tr>|<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
};

/**
 * Normalize date string into YYYY-MM-DD.
 */
const normalizeDate = (rawDate, fallbackDate) => {
  if (!rawDate) {
    return (fallbackDate ? new Date(fallbackDate) : new Date()).toISOString().split("T")[0];
  }

  const str = String(rawDate).trim();

  // YYYY-MM-DD
  const isoMatch = str.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  }

  // DD-MMM-YYYY or DD MMM YYYY or DD-MMM-YY
  const monthNameMatch = str.match(/\b(\d{1,2})[-\s/]([A-Za-z]{3,9})[-\s/,]*(\d{2,4})\b/);
  if (monthNameMatch) {
    const day = monthNameMatch[1].padStart(2, "0");
    const mon = MONTHS[monthNameMatch[2].slice(0, 3).toLowerCase()];
    let year = monthNameMatch[3];
    if (year.length === 2) year = `20${year}`;
    if (mon) return `${year}-${mon}-${day}`;
  }

  // DD-MM-YYYY or DD/MM/YY
  const dmyMatch = str.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})\b/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, "0");
    const mon = dmyMatch[2].padStart(2, "0");
    let year = dmyMatch[3];
    if (year.length === 2) year = `20${year}`;
    if (parseInt(mon, 10) <= 12 && parseInt(day, 10) <= 31) {
      return `${year}-${mon}-${day}`;
    }
  }

  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }

  return new Date().toISOString().split("T")[0];
};

/**
 * Determine if an email should be skipped before parsing/inserting.
 */
const shouldSkipEmail = ({ from = "", subject = "", body = "", settings = {} }) => {
  const combined = `${from} ${subject} ${body}`.toLowerCase();

  // Detect Gmail / email forwarding verification emails and surface code/link in logs without creating an expense
  if (
    combined.includes("forwarding-noreply@google.com") ||
    combined.includes("gmail forwarding confirmation")
  ) {
    const codeMatch = body.match(/Confirmation\s*code[:\s]+(\d{6,12})/i);
    const linkMatch = body.match(/https:\/\/mail(?:-settings)?\.google\.com\/mail\/[^\s<>"')]+/i);
    const parts = [];
    if (codeMatch) parts.push(`Gmail confirmation code: ${codeMatch[1]}`);
    if (linkMatch) parts.push(`Link: ${linkMatch[0]}`);
    return {
      skip: true,
      reason: parts.length > 0 ? parts.join(" | ") : "gmail_forwarding_confirmation",
    };
  }

  // Skip obvious non-transaction noise (OTPs, reminders, statements) unless it also says debited/credited/spent
  const hasTxnVerb = /\b(debited|credited|spent|paid|withdrawn|received|charged|debited by|txn of)\b/i.test(combined);
  if (!hasTxnVerb && NOISE_KEYWORDS.some((kw) => combined.includes(kw))) {
    return { skip: true, reason: "non_transaction_noise" };
  }

  // Self-transfer check using per-user settings
  const ownVpas = (settings.own_vpas || []).map((v) => v.toLowerCase().trim()).filter(Boolean);
  const ownLast4 = (settings.own_account_last4 || []).map((a) => a.toLowerCase().trim()).filter(Boolean);
  const ownNames = (settings.own_name_keywords || []).map((n) => n.toLowerCase().trim()).filter(Boolean);

  for (const vpa of ownVpas) {
    if (combined.includes(vpa)) {
      return { skip: true, reason: "self_transfer_vpa" };
    }
  }

  // Only treat own_account_last4 as self-transfer if it looks like a transfer between two of the user's accounts
  const matchedOwnAccounts = ownLast4.filter((last4) => new RegExp(`(?:xx|\\*|x|a/c|acct|account)\\s*${last4}\\b`, "i").test(combined));
  if (matchedOwnAccounts.length >= 2 || (matchedOwnAccounts.length >= 1 && /\bself\s*transfer\b|\bown\s*account\b/i.test(combined))) {
    return { skip: true, reason: "self_transfer_account" };
  }

  if (ownNames.length > 0 && /\btransfer\b|\bto\b/i.test(combined)) {
    const matchedName = ownNames.find((name) => combined.includes(name));
    if (matchedName && !/\bsalary\b/i.test(combined)) {
      return { skip: true, reason: "self_transfer_name" };
    }
  }

  // Investment / SIP check
  if (settings.auto_skip_investments !== false) {
    if (INVESTMENT_KEYWORDS.some((kw) => combined.includes(kw))) {
      return { skip: true, reason: "investment_sip" };
    }
  }

  // Refund check
  if (settings.auto_skip_refunds !== false) {
    if (REFUND_KEYWORDS.some((kw) => combined.includes(kw))) {
      return { skip: true, reason: "refund_requires_review" };
    }
  }

  return { skip: false };
};

/**
 * Bank-agnostic parser for Indian & international bank/UPI/card alert emails.
 */
const parseGenericBankAlert = ({ subject = "", body = "", receivedAt = null }) => {
  const text = `${subject}\n${body}`.replace(/\s+/g, " ").trim();

  // 1. Extract amount
  const amountMatch = text.match(/(?:INR|Rs\.?|₹|\$|USD)\s*([0-9]{1,3}(?:,[0-9]{2,3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/i);
  if (!amountMatch) {
    return null;
  }
  const amount = parseFloat(amountMatch[1].replace(/,/g, ""));
  if (!amount || Number.isNaN(amount) || amount <= 0) {
    return null;
  }

  // 2. Determine debit (expense) vs credit (income)
  const isCredit = /\b(credited|received|deposited|salary|cashback|dividend)\b/i.test(text) &&
    !/\b(debited|spent|paid|withdrawn|charged|purchase)\b/i.test(text);
  const isDebit = /\b(debited|spent|paid|withdrawn|charged|purchase|sent)\b/i.test(text);
  if (!isCredit && !isDebit) {
    return null;
  }
  const type = isCredit ? "income" : "expense";

  // 3. Extract account/card last 4 digits
  const accountMatch = text.match(/(?:A\/c|Acct|Account|Card)\s*(?:no\.?|ending\s*(?:in|with)|#)?\s*[xX*•]*(\d{4})\b/i)
    || text.match(/\b(?:XX|xx|\*{2,4})(\d{4})\b/);
  const accountLast4 = accountMatch ? accountMatch[1] : null;

  // 4. Extract reference ID (UPI / RRN / IMPS / NEFT / Txn)
  let referenceId = null;
  const upiSlashMatch = text.match(/UPI\/(\d{9,16})\/([^/\s,;]+)/i);
  if (upiSlashMatch) {
    referenceId = `UPI:${upiSlashMatch[1]}`;
  } else {
    const refMatch = text.match(/(?:UPI\s*(?:Ref(?:erence)?|Txn|ID)?|RRN|IMPS|NEFT|Ref(?:\s*No\.?)?)[:\s#-]+([A-Za-z0-9]{8,24})\b/i);
    if (refMatch) {
      const prefix = /upi/i.test(refMatch[0]) ? "UPI" : "REF";
      referenceId = `${prefix}:${refMatch[1]}`;
    }
  }

  // 5. Extract date
  const dateMatch = text.match(/(?:on|dated?)\s+(\d{1,2}[-/\s][A-Za-z]{3,9}[-/\s,]*\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|20\d{2}[-/]\d{1,2}[-/]\d{1,2})/i);
  const date = normalizeDate(dateMatch ? dateMatch[1] : null, receivedAt);

  // 6. Extract merchant / payee
  let merchant = null;
  if (upiSlashMatch && upiSlashMatch[2]) {
    merchant = upiSlashMatch[2].trim();
  }

  if (!merchant) {
    const towardsVpa = text.match(/(?:towards|to|at)\s+([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+)/i);
    if (towardsVpa) {
      merchant = towardsVpa[1];
    }
  }

  if (!merchant) {
    const merchantPhrase = text.match(/\b(?:paid\s+to|towards|from|at|to|Info[:\s]+(?:UPI\/)?|VPA\s+)\s+([A-Za-z0-9&._@ -]{2,45}?)(?:\s+(?:on|via|for|using|Ref|UPI|Avl|Available|Bal|is|has|by)\b|[.,;\n]|$)/i);
    if (merchantPhrase && merchantPhrase[1]) {
      const candidate = merchantPhrase[1].trim();
      const isNoiseCandidate =
        /^(?:UPI|your|your\s+a\/c|your\s+account|a\/c|account|card|inr|rs|times\s+new\s+roman|arial|helvetica|calibri|verdana|roboto|sans-serif|serif|utf-8)$/i.test(candidate);
      if (!isNoiseCandidate) {
        merchant = candidate;
      }
    }
  }

  if (!merchant && isCredit && /\bsalary\b/i.test(text)) {
    merchant = "Salary Deposit";
  }

  return {
    amount,
    type,
    merchant: merchant || null,
    description: merchant ? `${type === "income" ? "Received from" : "Paid to"} ${merchant}` : subject.slice(0, 120),
    accountLast4,
    date,
    referenceId,
    confidence: merchant ? "high" : "partial",
  };
};

/**
 * Gemini fallback parser for merchant receipts or non-standard bank emails.
 */
const parseEmailWithGemini = async ({ from, subject, body, categories = [], accounts = [], userId }) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
    return null;
  }

  const { GoogleGenerativeAI } = require("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const modelName = process.env.GEMINI_EMAIL_MODEL || "gemini-2.0-flash";
  const model = genAI.getGenerativeModel({ model: modelName });

  const categoryNames = categories.map((c) => c.name).join(", ") || "Food & Dining, Transportation, Shopping, Entertainment, Bills & Utilities, Health";
  const accountNames = accounts.map((a) => a.name).join(", ") || "Cash";

  const prompt = `You are a financial email parser for an expense tracker.
Extract transaction details from this email. If this email is NOT a completed financial transaction (e.g. OTP, marketing, bill reminder without payment, password-protected statement notice), set "isTransaction": false.

From: ${from}
Subject: ${subject}
Body:
${String(body).slice(0, 4000)}

Available Categories: ${categoryNames}
Available Accounts: ${accountNames}

Return ONLY valid JSON:
{
  "isTransaction": boolean,
  "amount": number,
  "type": "expense" | "income",
  "merchant": string | null,
  "description": string,
  "categoryName": string | null,
  "accountLast4": string | null,
  "accountName": string | null,
  "date": "YYYY-MM-DD",
  "referenceId": string | null
}`;

  try {
    const result = await model.generateContent(prompt);
    const usage = result.response.usageMetadata || {};
    if (userId) {
      query(
        `INSERT INTO ai_usage_logs (user_id, task_type, input_tokens, output_tokens, status)
         VALUES ($1, 'email_parse', $2, $3, 'success')`,
        [userId, usage.promptTokenCount || 0, usage.candidatesTokenCount || 0]
      ).catch(() => {});
    }

    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Gemini email parse error:", error.message);
    if (userId) {
      query(
        `INSERT INTO ai_usage_logs (user_id, task_type, input_tokens, output_tokens, status, error_message)
         VALUES ($1, 'email_parse', 0, 0, 'error', $2)`,
        [userId, error.message]
      ).catch(() => {});
    }
    return null;
  }
};

/**
 * Match extracted categoryName or merchant keywords to one of the user's categories.
 */
const matchCategory = (categories, categoryName, merchant = "", subject = "", body = "") => {
  if (!categories || categories.length === 0) return null;

  if (categoryName) {
    const exact = categories.find((c) => c.name.toLowerCase() === categoryName.toLowerCase());
    if (exact) return exact.id;
    const partial = categories.find((c) =>
      c.name.toLowerCase().includes(categoryName.toLowerCase()) ||
      categoryName.toLowerCase().includes(c.name.toLowerCase())
    );
    if (partial) return partial.id;
  }

  const text = `${merchant || ""} ${subject} ${body}`.toLowerCase();
  const keywordMap = [
    { match: /swiggy|zomato|restaurant|cafe|coffee|chai|bakery|food|dominos|pizza|kfc|mcdonald|blinkit|zepto|instamart/, cat: "Food" },
    { match: /uber|ola|rapido|metro|irctc|rail|flight|indigo|airindia|petrol|fuel|shell|hpcl|bpcl|fastag/, cat: "Transportation" },
    { match: /amazon|flipkart|myntra|ajio|nykaa|meesho|mall|store|mart|retail/, cat: "Shopping" },
    { match: /netflix|spotify|hotstar|prime video|bookmyshow|pvr|inox|cinema|youtube|gaming/, cat: "Entertainment" },
    { match: /airtel|jio|vi |vodafone|bsnl|electricity|bescom|tata power|gas|broadband|wifi|recharge|bill/, cat: "Bills" },
    { match: /pharmacy|apollo|medplus|1mg|pharmeasy|hospital|clinic|doctor|diagnostic|health/, cat: "Health" },
  ];

  for (const rule of keywordMap) {
    if (rule.match.test(text)) {
      const found = categories.find((c) => c.name.toLowerCase().includes(rule.cat.toLowerCase()));
      if (found) return found.id;
    }
  }

  return null;
};

/**
 * Match extracted accountLast4 or accountName to one of the user's bank_accounts.
 */
const matchBankAccount = (accounts, accountLast4, accountName, defaultBankAccountId) => {
  if (!accounts || accounts.length === 0) return defaultBankAccountId || null;

  if (accountLast4) {
    const byLast4 = accounts.find((a) => a.name && a.name.includes(accountLast4));
    if (byLast4) return byLast4.id;
  }

  if (accountName) {
    const byName = accounts.find((a) =>
      a.name && (
        a.name.toLowerCase().includes(accountName.toLowerCase()) ||
        accountName.toLowerCase().includes(a.name.toLowerCase())
      )
    );
    if (byName) return byName.id;
  }

  if (defaultBankAccountId) return defaultBankAccountId;

  const primary = accounts.find((a) => a.primary_account || a.is_primary);
  return primary ? primary.id : accounts[0].id;
};

/**
 * Full pipeline: filter -> regex parse -> Gemini fallback -> resolve category & account.
 */
const parseEmailTransaction = async ({ from, subject, text, html, receivedAt, messageId, settings, categories, accounts, userId }) => {
  const body = (text && text.trim()) ? text.trim() : htmlToText(html || "");

  const skipCheck = shouldSkipEmail({ from, subject, body, settings });
  if (skipCheck.skip) {
    return { status: "skipped", reason: skipCheck.reason };
  }

  let parsed = parseGenericBankAlert({ subject, body, receivedAt });

  // Fall back to Gemini when regex couldn't parse or missed merchant
  if (!parsed || parsed.confidence !== "high") {
    const aiParsed = await parseEmailWithGemini({ from, subject, body, categories, accounts, userId });
    if (aiParsed) {
      if (aiParsed.isTransaction === false && !parsed) {
        return { status: "skipped", reason: "not_a_transaction" };
      }
      if (aiParsed.isTransaction !== false && aiParsed.amount > 0) {
        parsed = {
          amount: Number(aiParsed.amount),
          type: aiParsed.type === "income" ? "income" : "expense",
          merchant: aiParsed.merchant || (parsed && parsed.merchant) || null,
          description: aiParsed.description || (parsed && parsed.description) || subject.slice(0, 120),
          categoryName: aiParsed.categoryName || null,
          accountLast4: aiParsed.accountLast4 || (parsed && parsed.accountLast4) || null,
          accountName: aiParsed.accountName || null,
          date: normalizeDate(aiParsed.date, receivedAt),
          referenceId: aiParsed.referenceId || (parsed && parsed.referenceId) || null,
        };
      }
    }
  }

  if (!parsed || !parsed.amount || parsed.amount <= 0) {
    return { status: "skipped", reason: "no_transaction_amount_found" };
  }

  const categoryId = matchCategory(categories, parsed.categoryName, parsed.merchant, subject, body);
  const bankAccountId = matchBankAccount(accounts, parsed.accountLast4, parsed.accountName, settings.default_bank_account_id);

  // Deduplication key: prefer UPI/bank reference ID; fall back to email messageId
  const externalReferenceId = parsed.referenceId || (messageId ? `MSG:${messageId}` : null);

  return {
    status: "parsed",
    data: {
      amount: parsed.amount,
      type: parsed.type,
      merchant: parsed.merchant,
      description: parsed.description || parsed.merchant || subject.slice(0, 120),
      date: parsed.date,
      categoryId,
      bankAccountId,
      externalReferenceId,
      receiptDetails: {
        source: "email_auto",
        from,
        subject,
        messageId: messageId || null,
        accountLast4: parsed.accountLast4 || null,
        referenceId: parsed.referenceId || null,
      },
    },
  };
};

module.exports = {
  htmlToText,
  normalizeDate,
  shouldSkipEmail,
  parseGenericBankAlert,
  parseEmailTransaction,
};
