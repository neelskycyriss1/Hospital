CREATE TABLE IF NOT EXISTS access_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    patient_id UUID NOT NULL REFERENCES patients(id),
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    ip_address VARCHAR(45),
    user_agent TEXT,
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_access_audit_user ON access_audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_access_audit_patient ON access_audit_logs(patient_id);
CREATE INDEX IF NOT EXISTS idx_access_audit_action ON access_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_access_audit_created ON access_audit_logs(created_at);

INSERT INTO hospital_settings (setting_key, setting_value, description)
SELECT 'session_timeout_minutes', '30', 'Session timeout in minutes'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'session_timeout_minutes');
