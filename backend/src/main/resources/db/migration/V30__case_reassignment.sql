-- Queue status for first doctor's entry when case is referred out
ALTER TYPE queue_status ADD VALUE IF NOT EXISTS 'REFERRED_OUT';

-- Case reassignment (doctor-to-doctor referral) tracking
CREATE TABLE IF NOT EXISTS case_reassignment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ,

    source_appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    source_queue_id UUID NOT NULL REFERENCES hospital_queue(id) ON DELETE CASCADE,
    from_doctor_id UUID NOT NULL REFERENCES doctors(id),
    to_doctor_id UUID NOT NULL REFERENCES doctors(id),

    reason_for_reassignment TEXT NOT NULL,
    source_status_at_reassignment VARCHAR(50) NOT NULL,

    referred_appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    referred_queue_id UUID NOT NULL REFERENCES hospital_queue(id) ON DELETE CASCADE,

    status VARCHAR(50) NOT NULL DEFAULT 'REFERRED',
    second_doctor_notes TEXT,
    sent_back_at TIMESTAMPTZ,
    completed_by_first_at TIMESTAMPTZ,

    UNIQUE(source_appointment_id),
    UNIQUE(referred_appointment_id)
);

CREATE INDEX IF NOT EXISTS idx_case_reassignment_from_doctor ON case_reassignment(from_doctor_id);
CREATE INDEX IF NOT EXISTS idx_case_reassignment_to_doctor ON case_reassignment(to_doctor_id);
CREATE INDEX IF NOT EXISTS idx_case_reassignment_status ON case_reassignment(status);
