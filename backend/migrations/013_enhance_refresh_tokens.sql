-- Add revoked flag and last_used tracking to refresh_tokens
ALTER TABLE refresh_tokens 
ADD COLUMN IF NOT EXISTS revoked BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS last_used_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS device_info TEXT,
ADD COLUMN IF NOT EXISTS ip_address TEXT;

-- Create index for cleanup queries
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_revoked ON refresh_tokens(revoked);

-- Function to cleanup expired tokens
CREATE OR REPLACE FUNCTION cleanup_expired_refresh_tokens()
RETURNS void AS $$
BEGIN
  DELETE FROM refresh_tokens 
  WHERE expires_at < NOW() OR revoked = true;
END;
$$ LANGUAGE plpgsql;
