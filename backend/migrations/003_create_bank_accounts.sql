-- Create bank_accounts table
CREATE TABLE IF NOT EXISTS bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  initial_balance DECIMAL(12,2) DEFAULT 0,
  current_balance DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_user_id ON bank_accounts(user_id);

-- Function to create default bank account for new users
CREATE OR REPLACE FUNCTION create_default_bank_account()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO bank_accounts (user_id, name, initial_balance, current_balance)
  VALUES (NEW.id, 'Cash', 0, 0);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to create default bank account when user is created
CREATE TRIGGER on_user_create_default_bank_account
  AFTER INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION create_default_bank_account();
