-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT 'folder',
  color TEXT DEFAULT '#10b981',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);

-- Function to create default categories for new users
CREATE OR REPLACE FUNCTION create_default_categories()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO categories (user_id, name, icon, color, is_default) VALUES
    (NEW.id, 'Food & Dining', 'utensils', '#f59e0b', true),
    (NEW.id, 'Transportation', 'car', '#3b82f6', true),
    (NEW.id, 'Shopping', 'shopping-bag', '#ec4899', true),
    (NEW.id, 'Entertainment', 'film', '#8b5cf6', true),
    (NEW.id, 'Bills & Utilities', 'zap', '#ef4444', true),
    (NEW.id, 'Health', 'heart', '#10b981', true);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to create default categories when user is created
CREATE TRIGGER on_user_create_default_categories
  AFTER INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION create_default_categories();
