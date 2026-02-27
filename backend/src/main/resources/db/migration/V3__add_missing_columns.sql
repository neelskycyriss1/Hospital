-- Add missing updated_at column to refresh_tokens (required by BaseEntity)
ALTER TABLE refresh_tokens 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;
