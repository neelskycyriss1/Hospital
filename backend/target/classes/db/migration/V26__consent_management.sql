CREATE TABLE IF NOT EXISTS consent_forms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    content TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    form_type VARCHAR(50) NOT NULL DEFAULT 'TREATMENT',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patient_consents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    consent_form_id UUID NOT NULL REFERENCES consent_forms(id),
    appointment_id UUID REFERENCES appointments(id),
    treatment_plan_id UUID REFERENCES treatment_plans(id),
    doctor_id UUID REFERENCES doctors(id),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    signed_at TIMESTAMP WITH TIME ZONE,
    revoked_at TIMESTAMP WITH TIME ZONE,
    revoke_reason TEXT,
    ip_address VARCHAR(50),
    signature_data TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_patient_consents_patient ON patient_consents(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_consents_form ON patient_consents(consent_form_id);
CREATE INDEX IF NOT EXISTS idx_patient_consents_status ON patient_consents(status);
CREATE INDEX IF NOT EXISTS idx_consent_forms_type ON consent_forms(form_type);
CREATE INDEX IF NOT EXISTS idx_consent_forms_active ON consent_forms(is_active);

INSERT INTO consent_forms (name, description, content, form_type) VALUES
('General Treatment Consent', 'Standard consent for medical treatment', 'I hereby consent to receive medical treatment at this facility. I understand the nature of the proposed treatment, its risks, and alternatives.', 'TREATMENT'),
('Data Processing Consent', 'GDPR/data privacy consent', 'I consent to the processing of my personal and medical data for the purpose of providing healthcare services.', 'DATA_PROCESSING'),
('Lab Test Consent', 'Consent for laboratory testing', 'I consent to the collection of samples and performance of laboratory tests as ordered by my physician.', 'LAB_TEST');
