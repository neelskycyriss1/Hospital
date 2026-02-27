-- ============================================================
-- V18: Case File Tokens for Shareable Links
-- ============================================================
-- Stores time-limited tokens for sharing patient case files via WhatsApp

CREATE TABLE IF NOT EXISTS case_file_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    token VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    used_at TIMESTAMP WITH TIME ZONE,
    access_count INTEGER DEFAULT 0,
    is_revoked BOOLEAN DEFAULT FALSE
);

-- Index for token lookup
CREATE INDEX IF NOT EXISTS idx_case_file_tokens_token ON case_file_tokens(token);

-- Index for patient tokens
CREATE INDEX IF NOT EXISTS idx_case_file_tokens_patient ON case_file_tokens(patient_id);

-- Index for cleanup of expired tokens
CREATE INDEX IF NOT EXISTS idx_case_file_tokens_expires ON case_file_tokens(expires_at) WHERE is_revoked = FALSE;

COMMENT ON TABLE case_file_tokens IS 'Stores time-limited tokens for shareable patient case file links';
