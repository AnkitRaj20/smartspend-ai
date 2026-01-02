-- Add is_archived column to groups table for archiving functionality
ALTER TABLE public.groups ADD COLUMN is_archived boolean NOT NULL DEFAULT false;