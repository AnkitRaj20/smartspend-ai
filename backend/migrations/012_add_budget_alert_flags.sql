-- Add notification flags to budget_limits

ALTER TABLE budget_limits
ADD COLUMN IF NOT EXISTS sent_after_80_percent boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS sent_after_100_percent boolean NOT NULL DEFAULT false;