const crypto = require("crypto");
const { query } = require("../config/database");
const { parseEmailTransaction } = require("../services/emailExpenseParser");
const checkAndSendBudgetAlert = require("../services/budgetAlertService");
const { emailEventBus, emitEmailImportEvent } = require("../services/emailEventBus");
const { verifyAccessToken } = require("../config/auth");

const INBOUND_DOMAIN = process.env.EMAIL_INBOUND_DOMAIN || "inbound.ankitcodes.tech";

/**
 * Constant-time comparison for webhook secret header.
 */
const verifyWebhookSecret = (req) => {
  const expected = process.env.EMAIL_WEBHOOK_SECRET;
  if (!expected) {
    return process.env.NODE_ENV !== "production";
  }
  const provided = req.headers["x-webhook-secret"] || "";
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(String(provided), "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
};

/**
 * Extract per-user inbound token from x-user-token header, body, or recipient email.
 * Supports: expenses+<token>@inbound.finoryx.com or <token>@inbound.finoryx.com
 */
const extractInboundToken = (req, payload) => {
  if (req.headers["x-user-token"]) {
    return String(req.headers["x-user-token"]).trim();
  }
  if (payload.userToken) {
    return String(payload.userToken).trim();
  }

  const recipients = Array.isArray(payload.to) ? payload.to : [payload.to, payload.recipient].filter(Boolean);
  for (const addr of recipients) {
    const emailStr = String(addr).toLowerCase();
    const plusMatch = emailStr.match(/\+([a-f0-9]{16,64})@/i);
    if (plusMatch) return plusMatch[1];
    const localMatch = emailStr.match(/^([a-f0-9]{16,64})@/i);
    if (localMatch) return localMatch[1];
  }

  return null;
};

/**
 * Normalize incoming webhook payload (supports Google Apps Script / custom JSON & Resend Inbound).
 */
const normalizePayload = (body) => {
  if (body && body.type === "email.received" && body.data) {
    return {
      messageId: body.data.email_id || body.data.message_id || null,
      from: body.data.from || "",
      to: body.data.to || [],
      subject: body.data.subject || "",
      text: body.data.text || "",
      html: body.data.html || "",
      receivedAt: body.data.created_at || body.created_at || null,
    };
  }

  return {
    messageId: body.messageId || body.message_id || null,
    from: body.from || "",
    to: body.to || body.recipient || "",
    subject: body.subject || "",
    text: body.text || body.body || "",
    html: body.html || "",
    receivedAt: body.receivedAt || body.date || null,
    userToken: body.userToken || null,
  };
};

/**
 * Record an entry in email_import_logs without failing the main request.
 */
const logEmailImport = async ({ userId, messageId, from, subject, status, reason, expenseId = null, parsedPayload = null }) => {
  try {
    await query(
      `INSERT INTO email_import_logs (user_id, message_id, from_email, subject, status, reason, expense_id, parsed_payload)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId,
        messageId || null,
        from ? String(from).slice(0, 255) : null,
        subject ? String(subject).slice(0, 500) : null,
        status,
        reason || null,
        expenseId,
        parsedPayload ? JSON.stringify(parsedPayload) : null,
      ]
    );
    emitEmailImportEvent(userId, {
      type: "email_import",
      status,
      subject: subject ? String(subject).slice(0, 500) : null,
      reason: reason || null,
      expenseId,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Failed to insert email_import_logs:", err.message);
  }
};

/**
 * POST /api/webhooks/email-expense
 * Multi-tenant inbound email webhook that parses transactions and creates expenses automatically.
 */
const handleEmailExpenseWebhook = async (req, res) => {
  if (!verifyWebhookSecret(req)) {
    return res.status(401).json({ success: false, message: "Invalid webhook secret" });
  }

  const payload = normalizePayload(req.body || {});
  const token = extractInboundToken(req, payload);

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Missing user inbound token (pass x-user-token header or expenses+<token>@... recipient)",
    });
  }

  try {
    const settingsRes = await query(
      `SELECT s.*, u.status as user_status
       FROM user_email_import_settings s
       JOIN users u ON u.id = s.user_id
       WHERE s.inbound_token = $1`,
      [token]
    );

    if (settingsRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Unknown inbound token" });
    }

    const settings = settingsRes.rows[0];
    if (settings.user_status && settings.user_status !== "active") {
      return res.status(403).json({ success: false, message: "User account is not active" });
    }

    if (!settings.is_enabled) {
      await logEmailImport({
        userId: settings.user_id,
        messageId: payload.messageId,
        from: payload.from,
        subject: payload.subject,
        status: "skipped",
        reason: "email_import_disabled",
      });
      return res.status(200).json({ success: true, status: "skipped", reason: "email_import_disabled" });
    }

    const outcome = await processEmailForUser({ settings, payload });
    return res.status(outcome.httpStatus || 200).json(outcome.body);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(200).json({ success: true, status: "duplicate" });
    }
    console.error("Email webhook error:", error);
    return res.status(500).json({ success: false, message: "Failed to process email transaction" });
  }
};

/**
 * Shared processor used by both inbound webhook and Gmail Pub/Sub sync.
 */
const processEmailForUser = async ({ settings, payload }) => {
  const [categoriesRes, accountsRes] = await Promise.all([
    query("SELECT id, name FROM categories WHERE user_id = $1", [settings.user_id]),
    query("SELECT id, name, is_primary FROM bank_accounts WHERE user_id = $1", [settings.user_id]),
  ]);

  const result = await parseEmailTransaction({
    ...payload,
    settings,
    categories: categoriesRes.rows,
    accounts: accountsRes.rows,
    userId: settings.user_id,
  });

  if (result.status === "skipped") {
    await logEmailImport({
      userId: settings.user_id,
      messageId: payload.messageId,
      from: payload.from,
      subject: payload.subject,
      status: "skipped",
      reason: result.reason,
    });
    return { httpStatus: 200, body: { success: true, status: "skipped", reason: result.reason } };
  }

  const tx = result.data;

  if (tx.externalReferenceId) {
    const existing = await query(
      `SELECT id FROM expenses WHERE user_id = $1 AND external_reference_id = $2`,
      [settings.user_id, tx.externalReferenceId]
    );
    if (existing.rows.length > 0) {
      await logEmailImport({
        userId: settings.user_id,
        messageId: payload.messageId,
        from: payload.from,
        subject: payload.subject,
        status: "duplicate",
        reason: "external_reference_exists",
        expenseId: existing.rows[0].id,
        parsedPayload: tx,
      });
      return {
        httpStatus: 200,
        body: { success: true, status: "duplicate", expenseId: existing.rows[0].id },
      };
    }
  }

  const insertRes = await query(
    `INSERT INTO expenses (
       user_id, category_id, bank_account_id, amount, description, merchant,
       date, type, source, external_reference_id, receipt_details
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'email_auto', $9, $10)
     RETURNING *`,
    [
      settings.user_id,
      tx.categoryId,
      tx.bankAccountId,
      tx.amount,
      tx.description,
      tx.merchant,
      tx.date,
      tx.type,
      tx.externalReferenceId,
      JSON.stringify(tx.receiptDetails),
    ]
  );

  const createdExpense = insertRes.rows[0];

  await logEmailImport({
    userId: settings.user_id,
    messageId: payload.messageId,
    from: payload.from,
    subject: payload.subject,
    status: "created",
    expenseId: createdExpense.id,
    parsedPayload: tx,
  });

  if (tx.type === "expense" && tx.categoryId) {
    checkAndSendBudgetAlert(settings.user_id, tx.categoryId).catch((err) => {
      console.error("Budget alert check failed after email import:", err.message);
    });
  }

  return {
    httpStatus: 201,
    body: { success: true, status: "created", data: createdExpense },
  };
};

/**
 * GET /api/webhooks/email-expense/settings
 * Auto-provisions settings for the authenticated user and returns recent import logs.
 */
const getEmailImportSettings = async (req, res, next) => {
  try {
    await query(
      `INSERT INTO user_email_import_settings (user_id)
       VALUES ($1)
       ON CONFLICT (user_id) DO NOTHING`,
      [req.user.id]
    );

    const [settingsRes, logsRes] = await Promise.all([
      query("SELECT * FROM user_email_import_settings WHERE user_id = $1", [req.user.id]),
      query(
        `SELECT id, message_id, from_email, subject, status, reason, expense_id, created_at
         FROM email_import_logs
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 25`,
        [req.user.id]
      ),
    ]);

    const settings = settingsRes.rows[0];
    return res.json({
      success: true,
      data: {
        ...settings,
        inbound_address: `expenses+${settings.inbound_token}@${INBOUND_DOMAIN}`,
        logs: logsRes.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/webhooks/email-expense/settings
 */
const updateEmailImportSettings = async (req, res, next) => {
  try {
    const {
      is_enabled,
      own_vpas,
      own_account_last4,
      own_name_keywords,
      auto_skip_investments,
      auto_skip_refunds,
      default_bank_account_id,
    } = req.body;

    const cleanArray = (arr) =>
      Array.isArray(arr)
        ? arr.map((item) => String(item).trim()).filter(Boolean)
        : undefined;

    await query(
      `INSERT INTO user_email_import_settings (user_id)
       VALUES ($1)
       ON CONFLICT (user_id) DO NOTHING`,
      [req.user.id]
    );

    const result = await query(
      `UPDATE user_email_import_settings
       SET is_enabled = COALESCE($2, is_enabled),
           own_vpas = COALESCE($3, own_vpas),
           own_account_last4 = COALESCE($4, own_account_last4),
           own_name_keywords = COALESCE($5, own_name_keywords),
           auto_skip_investments = COALESCE($6, auto_skip_investments),
           auto_skip_refunds = COALESCE($7, auto_skip_refunds),
           default_bank_account_id = $8
       WHERE user_id = $1
       RETURNING *`,
      [
        req.user.id,
        typeof is_enabled === "boolean" ? is_enabled : null,
        cleanArray(own_vpas) || null,
        cleanArray(own_account_last4) || null,
        cleanArray(own_name_keywords) || null,
        typeof auto_skip_investments === "boolean" ? auto_skip_investments : null,
        typeof auto_skip_refunds === "boolean" ? auto_skip_refunds : null,
        default_bank_account_id || null,
      ]
    );

    const settings = result.rows[0];
    return res.json({
      success: true,
      data: {
        ...settings,
        inbound_address: `expenses+${settings.inbound_token}@${INBOUND_DOMAIN}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/webhooks/email-expense/settings/rotate-token
 */
const rotateInboundToken = async (req, res, next) => {
  try {
    const newToken = crypto.randomBytes(16).toString("hex");
    const result = await query(
      `UPDATE user_email_import_settings
       SET inbound_token = $2
       WHERE user_id = $1
       RETURNING *`,
      [req.user.id, newToken]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Settings not found" });
    }

    const settings = result.rows[0];
    return res.json({
      success: true,
      data: {
        ...settings,
        inbound_address: `expenses+${settings.inbound_token}@${INBOUND_DOMAIN}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/webhooks/email-expense/stream?token=<accessToken>
 * Server-Sent Events (SSE) endpoint for real-time UI updates without polling.
 */
const streamEmailImportEvents = (req, res) => {
  const token = req.query.token || (req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : null);
  if (!token) {
    return res.status(401).json({ success: false, message: "Missing token" });
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }

  const userId = decoded.userId;
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  res.write(`data: ${JSON.stringify({ type: "connected" })}\n\n`);

  const onEvent = (payload) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  const heartbeat = setInterval(() => {
    res.write(": ping\n\n");
  }, 25000);

  emailEventBus.on(`user:${userId}`, onEvent);

  req.on("close", () => {
    clearInterval(heartbeat);
    emailEventBus.off(`user:${userId}`, onEvent);
  });
};

/**
 * GET /api/webhooks/email-expense/logs?page=1&limit=10&status=all&search=...
 * Paginated and filterable email import logs for the authenticated user.
 */
const getEmailImportLogs = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const offset = (page - 1) * limit;
    const status = req.query.status && req.query.status !== "all" ? String(req.query.status).trim() : null;
    const search = req.query.search ? String(req.query.search).trim() : null;

    const conditions = ["user_id = $1"];
    const params = [req.user.id];

    if (status && ["created", "duplicate", "skipped", "failed"].includes(status)) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(`(COALESCE(subject, '') ILIKE $${idx} OR COALESCE(from_email, '') ILIKE $${idx} OR COALESCE(reason, '') ILIKE $${idx})`);
    }

    const whereClause = conditions.join(" AND ");

    const [countRes, logsRes] = await Promise.all([
      query(`SELECT COUNT(*)::int AS total FROM email_import_logs WHERE ${whereClause}`, params),
      query(
        `SELECT id, message_id, from_email, subject, status, reason, expense_id, created_at
         FROM email_import_logs
         WHERE ${whereClause}
         ORDER BY created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset]
      ),
    ]);

    const total = countRes.rows[0]?.total || 0;
    return res.json({
      success: true,
      data: {
        logs: logsRes.rows,
        total,
        page,
        limit,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  handleEmailExpenseWebhook,
  processEmailForUser,
  getEmailImportSettings,
  getEmailImportLogs,
  updateEmailImportSettings,
  rotateInboundToken,
  streamEmailImportEvents,
};

