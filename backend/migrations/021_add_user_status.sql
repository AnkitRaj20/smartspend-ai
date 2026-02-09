-- Add status column to users table
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_status') THEN
    CREATE TYPE user_status AS ENUM ('active', 'inactive', 'blocked');
  END IF;
END $$;

ALTER TABLE users ADD COLUMN IF NOT EXISTS status user_status DEFAULT 'active';

CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
