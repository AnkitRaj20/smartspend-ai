CREATE TABLE IF NOT EXISTS ai_insights_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  insights_json JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_insights_cache_user_id ON ai_insights_cache(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_cache_created_at ON ai_insights_cache(created_at DESC);
