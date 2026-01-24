-- User Onboarding State Tracking
-- Tracks user onboarding progress and completion status

-- Add onboarding fields to users table if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='onboarding_completed') THEN
        ALTER TABLE users ADD COLUMN onboarding_completed BOOLEAN DEFAULT false;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='users' AND column_name='onboarding_step') THEN
        ALTER TABLE users ADD COLUMN onboarding_step INTEGER DEFAULT 0;
    END IF;
END $$;

-- Create index for querying users by onboarding status
CREATE INDEX IF NOT EXISTS idx_users_onboarding ON users(onboarding_completed);

-- Function to update onboarding progress
CREATE OR REPLACE FUNCTION update_onboarding_progress(
    p_user_id UUID,
    p_step INTEGER,
    p_completed BOOLEAN DEFAULT false
) RETURNS VOID AS $$
BEGIN
    UPDATE users
    SET onboarding_step = p_step,
        onboarding_completed = p_completed,
        updated_at = NOW()
    WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get onboarding status
CREATE OR REPLACE FUNCTION get_onboarding_status(p_user_id UUID)
RETURNS TABLE(
    step INTEGER,
    completed BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT onboarding_step, onboarding_completed
    FROM users
    WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql;
