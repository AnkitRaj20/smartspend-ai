-- Create budget_limits table
CREATE TABLE IF NOT EXISTS budget_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  monthly_limit DECIMAL(12,2) DEFAULT 0,
  weekly_limit DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_budget_limits_user_id ON budget_limits(user_id);

-- Function to create default budget for new users
CREATE OR REPLACE FUNCTION create_default_budget()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO budget_limits (user_id, monthly_limit, weekly_limit)
  VALUES (NEW.id, 5000, 1250);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to create default budget when user is created
CREATE TRIGGER on_user_create_default_budget
  AFTER INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION create_default_budget();
