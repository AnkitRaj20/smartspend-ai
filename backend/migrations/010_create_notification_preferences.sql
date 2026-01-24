-- Email Notification Preferences and Verification Schema
-- This migration creates tables for managing user notification preferences and email verification

-- Enable pgcrypto extension for gen_random_bytes function
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create notification preferences table
CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  
  -- Email notification toggles
  email_verified BOOLEAN DEFAULT false,
  budget_alerts BOOLEAN DEFAULT true,
  weekly_summary BOOLEAN DEFAULT true,
  monthly_recap BOOLEAN DEFAULT true,
  group_updates BOOLEAN DEFAULT true,
  marketing_emails BOOLEAN DEFAULT false,
  payment_receipts BOOLEAN DEFAULT true,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create email verification tokens table
CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_verification_user_id ON email_verification_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_email_verification_token ON email_verification_tokens(token);

-- Create password reset tokens table
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_user_id ON password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_token ON password_reset_tokens(token);

-- Trigger for notification_preferences updated_at
CREATE TRIGGER update_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to handle new user notification preferences creation
CREATE OR REPLACE FUNCTION create_notification_preferences()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notification_preferences (user_id, email_verified)
  VALUES (NEW.id, false)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-create notification preferences for new users
CREATE TRIGGER on_user_created_notification_prefs
  AFTER INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION create_notification_preferences();

-- Create notification preferences for existing users
INSERT INTO notification_preferences (user_id, email_verified)
SELECT id, false
FROM users
WHERE id NOT IN (SELECT user_id FROM notification_preferences)
ON CONFLICT (user_id) DO NOTHING;

-- Function to generate random token
CREATE OR REPLACE FUNCTION generate_verification_token(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_token TEXT;
BEGIN
  -- Generate random 64-character token
  v_token := encode(gen_random_bytes(32), 'hex');
  
  -- Insert token with 24-hour expiry
  INSERT INTO email_verification_tokens (user_id, token, expires_at)
  VALUES (p_user_id, v_token, NOW() + INTERVAL '24 hours');
  
  RETURN v_token;
END;
$$ LANGUAGE plpgsql;

-- Function to generate password reset token
CREATE OR REPLACE FUNCTION generate_password_reset_token(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_token TEXT;
BEGIN
  -- Generate random 64-character token
  v_token := encode(gen_random_bytes(32), 'hex');
  
  -- Invalidate any existing unused tokens for this user
  UPDATE password_reset_tokens
  SET used_at = NOW()
  WHERE user_id = p_user_id AND used_at IS NULL;
  
  -- Insert new token with 1-hour expiry
  INSERT INTO password_reset_tokens (user_id, token, expires_at)
  VALUES (p_user_id, v_token, NOW() + INTERVAL '1 hour');
  
  RETURN v_token;
END;
$$ LANGUAGE plpgsql;

-- Function to verify email token
CREATE OR REPLACE FUNCTION verify_email_token(p_token TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  v_user_id UUID;
  v_expires_at TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Get user ID and expiry
  SELECT user_id, expires_at INTO v_user_id, v_expires_at
  FROM email_verification_tokens
  WHERE token = p_token AND verified_at IS NULL;
  
  -- Check if token exists and is not expired
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  IF v_expires_at < NOW() THEN
    RETURN false;
  END IF;
  
  -- Mark token as verified
  UPDATE email_verification_tokens
  SET verified_at = NOW()
  WHERE token = p_token;
  
  -- Update user's email_verified status
  UPDATE users
  SET email_verified = true
  WHERE id = v_user_id;
  
  -- Update notification preferences
  UPDATE notification_preferences
  SET email_verified = true
  WHERE user_id = v_user_id;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql;
