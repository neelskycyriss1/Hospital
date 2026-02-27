-- ============================================================
-- V16: Appointment Case Completion Tracking
-- ============================================================
-- Adds fields to appointments table to track case completion
-- Links appointments to exit summaries

-- Add case completion fields to appointments table
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS case_completed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS exit_summary_id UUID REFERENCES exit_summaries(id);

CREATE INDEX IF NOT EXISTS idx_appointments_case_completed ON appointments(case_completed_at) WHERE case_completed_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_appointments_exit_summary ON appointments(exit_summary_id) WHERE exit_summary_id IS NOT NULL;

COMMENT ON COLUMN appointments.case_completed_at IS 'Timestamp when the consultation case was completed';
COMMENT ON COLUMN appointments.exit_summary_id IS 'Reference to the exit summary generated for this consultation';
