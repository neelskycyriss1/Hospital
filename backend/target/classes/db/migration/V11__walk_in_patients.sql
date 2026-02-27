-- V11: Add walk-in patient functionality

-- Make appointment_id nullable in hospital_queue for walk-in patients
ALTER TABLE hospital_queue ALTER COLUMN appointment_id DROP NOT NULL;

-- Add walk-in related columns to hospital_queue
ALTER TABLE hospital_queue ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT FALSE;
ALTER TABLE hospital_queue ADD COLUMN IF NOT EXISTS chief_complaint_id UUID;
ALTER TABLE hospital_queue ADD COLUMN IF NOT EXISTS reason_for_visit VARCHAR(500);

-- Add foreign key constraint for chief_complaint
-- Add foreign key constraint for chief_complaint (only if not already present)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_queue_chief_complaint'
    ) THEN
        ALTER TABLE hospital_queue
            ADD CONSTRAINT fk_queue_chief_complaint
            FOREIGN KEY (chief_complaint_id)
            REFERENCES chief_complaints(id);
    END IF;
END $$;
-- Drop the unique constraint on appointment_id (since walk-ins won't have appointments)
ALTER TABLE hospital_queue DROP CONSTRAINT IF EXISTS hospital_queue_appointment_id_key;

-- Create a partial unique index (only for non-null appointment_ids)
CREATE UNIQUE INDEX IF NOT EXISTS idx_hospital_queue_appointment_unique 
    ON hospital_queue(appointment_id) 
    WHERE appointment_id IS NOT NULL;

-- Add index for walk-in queries
CREATE INDEX IF NOT EXISTS idx_hospital_queue_walk_in ON hospital_queue(is_walk_in, queue_date);

-- Add patient type enum if needed for future use
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'patient_visit_type') THEN
        CREATE TYPE patient_visit_type AS ENUM ('ONLINE', 'WALK_IN');
    END IF;
END $$;

-- Add visit_type column to track patient type in queue
ALTER TABLE hospital_queue ADD COLUMN IF NOT EXISTS visit_type VARCHAR(20) DEFAULT 'ONLINE';

COMMENT ON COLUMN hospital_queue.is_walk_in IS 'True if patient walked in without appointment';
COMMENT ON COLUMN hospital_queue.chief_complaint_id IS 'Chief complaint selected by walk-in patient';
COMMENT ON COLUMN hospital_queue.reason_for_visit IS 'Reason for visit (walk-in patients)';
COMMENT ON COLUMN hospital_queue.visit_type IS 'Type of visit: ONLINE or WALK_IN';
