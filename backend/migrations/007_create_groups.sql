-- Create split type enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'split_type') THEN
    CREATE TYPE split_type AS ENUM ('equal', 'unequal', 'percentage');
  END IF;
END $$;

-- Create groups table
CREATE TABLE IF NOT EXISTS groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_by UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  is_archived BOOLEAN DEFAULT false,
  invite_code TEXT UNIQUE NOT NULL DEFAULT substring(md5(random()::text) from 1 for 8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_groups_created_by ON groups(created_by);
CREATE INDEX IF NOT EXISTS idx_groups_invite_code ON groups(invite_code);

-- Create group_members table
CREATE TABLE IF NOT EXISTS group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT,
  email TEXT,
  nickname TEXT,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, user_id),
  UNIQUE(group_id, email)
);

CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);

-- Create group_expenses table
CREATE TABLE IF NOT EXISTS group_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  paid_by_member_id UUID REFERENCES group_members(id) ON DELETE CASCADE NOT NULL,
  split_type split_type NOT NULL DEFAULT 'equal',
  date DATE DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_group_expenses_group_id ON group_expenses(group_id);
CREATE INDEX IF NOT EXISTS idx_group_expenses_paid_by ON group_expenses(paid_by_member_id);

-- Create group_expense_splits table
CREATE TABLE IF NOT EXISTS group_expense_splits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID REFERENCES group_expenses(id) ON DELETE CASCADE NOT NULL,
  member_id UUID REFERENCES group_members(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  is_settled BOOLEAN DEFAULT false,
  settled_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(expense_id, member_id)
);

CREATE INDEX IF NOT EXISTS idx_group_expense_splits_expense_id ON group_expense_splits(expense_id);
CREATE INDEX IF NOT EXISTS idx_group_expense_splits_member_id ON group_expense_splits(member_id);

-- Create group_settlements table
CREATE TABLE IF NOT EXISTS group_settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  paid_by_member_id UUID REFERENCES group_members(id) ON DELETE CASCADE NOT NULL,
  paid_to_member_id UUID REFERENCES group_members(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  note TEXT,
  record_in_personal BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_group_settlements_group_id ON group_settlements(group_id);

-- Trigger for groups updated_at
CREATE TRIGGER update_groups_updated_at
  BEFORE UPDATE ON groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate group balances
CREATE OR REPLACE FUNCTION get_group_balances(_group_id UUID)
RETURNS TABLE (
  member_id UUID,
  user_id UUID,
  name TEXT,
  email TEXT,
  balance DECIMAL(12,2)
) AS $$
BEGIN
  RETURN QUERY
  WITH expense_paid AS (
    SELECT paid_by_member_id as mid, COALESCE(SUM(amount), 0) as paid
    FROM group_expenses
    WHERE group_id = _group_id
    GROUP BY paid_by_member_id
  ),
  expense_owed AS (
    SELECT ges.member_id as mid, COALESCE(SUM(ges.amount), 0) as owed
    FROM group_expense_splits ges
    JOIN group_expenses ge ON ge.id = ges.expense_id
    WHERE ge.group_id = _group_id
    GROUP BY ges.member_id
  ),
  settlements_paid AS (
    SELECT paid_by_member_id as mid, COALESCE(SUM(amount), 0) as settled_paid
    FROM group_settlements
    WHERE group_id = _group_id
    GROUP BY paid_by_member_id
  ),
  settlements_received AS (
    SELECT paid_to_member_id as mid, COALESCE(SUM(amount), 0) as settled_received
    FROM group_settlements
    WHERE group_id = _group_id
    GROUP BY paid_to_member_id
  )
  SELECT 
    gm.id as member_id,
    gm.user_id,
    gm.name,
    gm.email,
    (COALESCE(ep.paid, 0) - COALESCE(eo.owed, 0) + COALESCE(sp.settled_paid, 0) - COALESCE(sr.settled_received, 0))::DECIMAL(12,2) as balance
  FROM group_members gm
  LEFT JOIN expense_paid ep ON ep.mid = gm.id
  LEFT JOIN expense_owed eo ON eo.mid = gm.id
  LEFT JOIN settlements_paid sp ON sp.mid = gm.id
  LEFT JOIN settlements_received sr ON sr.mid = gm.id
  WHERE gm.group_id = _group_id;
END;
$$ LANGUAGE plpgsql;
