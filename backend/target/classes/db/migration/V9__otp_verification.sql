-- OTP Verification table for phone number verification before registration
-- Follows entity conventions with BaseEntity pattern (id, created_at, updated_at)

CREATE TABLE IF NOT EXISTS otp_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number VARCHAR(20) NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_at TIMESTAMP WITH TIME ZONE,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for faster lookups (following repository query patterns)
CREATE INDEX IF NOT EXISTS idx_otp_phone_number ON otp_verifications(phone_number);
CREATE INDEX IF NOT EXISTS idx_otp_expires_at ON otp_verifications(expires_at);
CREATE INDEX IF NOT EXISTS idx_otp_verified ON otp_verifications(verified);
CREATE INDEX IF NOT EXISTS idx_otp_created_at ON otp_verifications(created_at);

-- Composite index for common query pattern (findLatestPendingByPhoneNumber)
CREATE INDEX IF NOT EXISTS idx_otp_phone_verified_expires ON otp_verifications(phone_number, verified, expires_at);

-- Table comment
COMMENT ON TABLE otp_verifications IS 'Stores OTP codes for phone verification during patient registration';
COMMENT ON COLUMN otp_verifications.phone_number IS 'Normalized phone number (10 digits)';
COMMENT ON COLUMN otp_verifications.otp_code IS '6-digit OTP code';
COMMENT ON COLUMN otp_verifications.expires_at IS 'OTP expiry timestamp';
COMMENT ON COLUMN otp_verifications.verified IS 'Whether OTP has been verified';
COMMENT ON COLUMN otp_verifications.verified_at IS 'Timestamp when OTP was verified';
COMMENT ON COLUMN otp_verifications.attempts IS 'Number of verification attempts';
