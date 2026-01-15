-- Create workflow_preferences table for user-configurable schedules
CREATE TABLE public.workflow_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  weekly_summary_enabled BOOLEAN NOT NULL DEFAULT true,
  weekly_summary_day INTEGER NOT NULL DEFAULT 1, -- 0=Sunday, 1=Monday, ..., 6=Saturday
  weekly_summary_hour INTEGER NOT NULL DEFAULT 9, -- Hour in UTC (0-23)
  monthly_report_enabled BOOLEAN NOT NULL DEFAULT true,
  monthly_report_day INTEGER NOT NULL DEFAULT 1, -- Day of month (1-28)
  monthly_report_hour INTEGER NOT NULL DEFAULT 9,
  budget_alert_enabled BOOLEAN NOT NULL DEFAULT true,
  budget_alert_threshold INTEGER NOT NULL DEFAULT 80, -- Percentage threshold
  group_reminder_enabled BOOLEAN NOT NULL DEFAULT true,
  group_reminder_day INTEGER NOT NULL DEFAULT 5, -- 0=Sunday, 5=Friday
  group_reminder_hour INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.workflow_preferences ENABLE ROW LEVEL SECURITY;

-- Users can view their own preferences
CREATE POLICY "Users can view their own workflow preferences"
ON public.workflow_preferences FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own preferences
CREATE POLICY "Users can insert their own workflow preferences"
ON public.workflow_preferences FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own preferences
CREATE POLICY "Users can update their own workflow preferences"
ON public.workflow_preferences FOR UPDATE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_workflow_preferences_updated_at
BEFORE UPDATE ON public.workflow_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create default preferences for existing users
INSERT INTO public.workflow_preferences (user_id)
SELECT id FROM auth.users
ON CONFLICT (user_id) DO NOTHING;