-- Add email import & deduplication fields to expenses
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS merchant TEXT;
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'manual';
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS external_reference_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_expenses_user_external_ref
  ON expenses(user_id, external_reference_id)
  WHERE external_reference_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_expenses_source ON expenses(source);

-- Per-user multi-tenant email import settings
CREATE TABLE IF NOT EXISTS user_email_import_settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  inbound_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  own_vpas TEXT[] NOT NULL DEFAULT '{}',
  own_account_last4 TEXT[] NOT NULL DEFAULT '{}',
  own_name_keywords TEXT[] NOT NULL DEFAULT '{}',
  auto_skip_investments BOOLEAN NOT NULL DEFAULT true,
  auto_skip_refunds BOOLEAN NOT NULL DEFAULT true,
  default_bank_account_id UUID REFERENCES bank_accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_email_import_settings_token
  ON user_email_import_settings(inbound_token);

-- Trigger to keep updated_at fresh
DROP TRIGGER IF EXISTS update_user_email_import_settings_updated_at ON user_email_import_settings;
CREATE TRIGGER update_user_email_import_settings_updated_at
  BEFORE UPDATE ON user_email_import_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Audit / status log of processed emails per user
CREATE TABLE IF NOT EXISTS email_import_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  message_id TEXT,
  from_email TEXT,
  subject TEXT,
  status TEXT NOT NULL CHECK (status IN ('created', 'duplicate', 'skipped', 'failed')),
  reason TEXT,
  expense_id UUID REFERENCES expenses(id) ON DELETE SET NULL,
  parsed_payload JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_import_logs_user_created
  ON email_import_logs(user_id, created_at DESC);

