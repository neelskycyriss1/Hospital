-- Add IN_PROGRESS to lab_order_status (only if not already present)
-- This must be in a separate migration because PostgreSQL requires enum additions to be committed before use
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e
        JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'lab_order_status' AND e.enumlabel = 'IN_PROGRESS'
    ) THEN
        ALTER TYPE lab_order_status ADD VALUE 'IN_PROGRESS' AFTER 'SAMPLE_COLLECTED';
    END IF;
END $$;