-- ============================================================
-- V7: Patient Medical Records - Notes, Attachments, Prescriptions, Treatment Plans, Discharge Summaries
-- ============================================================

-- Patient Notes Table (Doctor's clinical notes about patient illness)
CREATE TABLE patient_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    appointment_id UUID REFERENCES appointments(id),
    note_type VARCHAR(50) NOT NULL DEFAULT 'CLINICAL', -- CLINICAL, FOLLOW_UP, OBSERVATION, HISTORY
    title VARCHAR(200),
    content TEXT NOT NULL,
    is_private BOOLEAN DEFAULT FALSE, -- If true, only the creating doctor can see it
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_patient_notes_patient ON patient_notes(patient_id);
CREATE INDEX idx_patient_notes_doctor ON patient_notes(doctor_id);
CREATE INDEX idx_patient_notes_appointment ON patient_notes(appointment_id);
CREATE INDEX idx_patient_notes_created ON patient_notes(created_at DESC);
CREATE INDEX idx_patient_notes_type ON patient_notes(note_type);

-- Patient Attachments Table (Scan reports, X-rays, blood tests, etc.)
CREATE TABLE patient_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    uploaded_by_doctor_id UUID REFERENCES doctors(id),
    uploaded_by_lab_tech_id UUID REFERENCES lab_technicians(id),
    appointment_id UUID REFERENCES appointments(id),
    lab_order_id UUID REFERENCES lab_orders(id),
    
    -- File information
    file_name VARCHAR(255) NOT NULL,
    original_file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL, -- MIME type
    file_size BIGINT NOT NULL, -- in bytes
    file_path VARCHAR(500) NOT NULL, -- Storage path
    
    -- Categorization
    attachment_type VARCHAR(50) NOT NULL, -- SCAN_REPORT, XRAY, BLOOD_TEST, MRI, CT_SCAN, PRESCRIPTION, DISCHARGE_SUMMARY, OTHER
    category VARCHAR(100), -- Additional categorization (e.g., Cardiology, Neurology)
    
    -- Metadata
    title VARCHAR(200),
    description TEXT,
    report_date DATE, -- Date of the report/scan
    
    -- Status
    is_verified BOOLEAN DEFAULT FALSE,
    verified_by UUID REFERENCES doctors(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_patient_attachments_patient ON patient_attachments(patient_id);
CREATE INDEX idx_patient_attachments_doctor ON patient_attachments(uploaded_by_doctor_id);
CREATE INDEX idx_patient_attachments_type ON patient_attachments(attachment_type);
CREATE INDEX idx_patient_attachments_created ON patient_attachments(created_at DESC);
CREATE INDEX idx_patient_attachments_appointment ON patient_attachments(appointment_id);

-- Prescriptions Table
CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    appointment_id UUID REFERENCES appointments(id),
    
    prescription_number VARCHAR(50) UNIQUE,
    prescription_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Diagnosis
    diagnosis TEXT,
    chief_complaint TEXT,
    
    -- Vitals at time of prescription
    blood_pressure VARCHAR(20),
    pulse_rate INTEGER,
    temperature DECIMAL(4,1),
    weight DECIMAL(5,2),
    height DECIMAL(5,2),
    spo2 INTEGER,
    
    -- Additional notes
    clinical_notes TEXT,
    advice TEXT,
    follow_up_date DATE,
    follow_up_instructions TEXT,
    
    -- Status
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, COMPLETED, CANCELLED
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_prescriptions_patient ON prescriptions(patient_id);
CREATE INDEX idx_prescriptions_doctor ON prescriptions(doctor_id);
CREATE INDEX idx_prescriptions_appointment ON prescriptions(appointment_id);
CREATE INDEX idx_prescriptions_date ON prescriptions(prescription_date DESC);
CREATE INDEX idx_prescriptions_number ON prescriptions(prescription_number);

-- Prescription Items (Medicines)
CREATE TABLE prescription_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
    
    medicine_name VARCHAR(200) NOT NULL,
    generic_name VARCHAR(200),
    dosage VARCHAR(100) NOT NULL, -- e.g., "500mg"
    frequency VARCHAR(100) NOT NULL, -- e.g., "Twice daily", "1-0-1"
    duration VARCHAR(100) NOT NULL, -- e.g., "7 days", "2 weeks"
    route VARCHAR(50), -- Oral, IV, Topical, etc.
    instructions TEXT, -- e.g., "Take after meals"
    quantity INTEGER,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_prescription_items_prescription ON prescription_items(prescription_id);

-- Treatment Plans Table
CREATE TABLE treatment_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    appointment_id UUID REFERENCES appointments(id),
    
    plan_name VARCHAR(200) NOT NULL,
    diagnosis TEXT NOT NULL,
    
    -- Treatment details
    treatment_goals TEXT,
    treatment_approach TEXT NOT NULL,
    procedures_planned TEXT,
    estimated_duration VARCHAR(100),
    
    -- Timeline
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expected_end_date DATE,
    actual_end_date DATE,
    
    -- Status
    status VARCHAR(20) DEFAULT 'ACTIVE', -- ACTIVE, ON_HOLD, COMPLETED, CANCELLED
    progress_notes TEXT,
    
    -- Cost estimate
    estimated_cost DECIMAL(12, 2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_treatment_plans_patient ON treatment_plans(patient_id);
CREATE INDEX idx_treatment_plans_doctor ON treatment_plans(doctor_id);
CREATE INDEX idx_treatment_plans_status ON treatment_plans(status);
CREATE INDEX idx_treatment_plans_dates ON treatment_plans(start_date, expected_end_date);

-- Treatment Plan Milestones
CREATE TABLE treatment_plan_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    treatment_plan_id UUID NOT NULL REFERENCES treatment_plans(id) ON DELETE CASCADE,
    
    milestone_name VARCHAR(200) NOT NULL,
    description TEXT,
    target_date DATE,
    completed_date DATE,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, IN_PROGRESS, COMPLETED, SKIPPED
    notes TEXT,
    
    sequence_order INTEGER NOT NULL DEFAULT 1,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_milestones_plan ON treatment_plan_milestones(treatment_plan_id);
CREATE INDEX idx_milestones_status ON treatment_plan_milestones(status);

-- Discharge Summaries Table
CREATE TABLE discharge_summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    appointment_id UUID REFERENCES appointments(id),
    
    summary_number VARCHAR(50) UNIQUE,
    
    -- Admission details
    admission_date DATE NOT NULL,
    discharge_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Diagnosis
    admission_diagnosis TEXT NOT NULL,
    final_diagnosis TEXT NOT NULL,
    secondary_diagnosis TEXT,
    
    -- Treatment summary
    treatment_given TEXT NOT NULL,
    procedures_performed TEXT,
    investigation_summary TEXT,
    
    -- Condition
    condition_at_admission TEXT,
    condition_at_discharge TEXT NOT NULL,
    
    -- Discharge details
    discharge_type VARCHAR(50) DEFAULT 'REGULAR', -- REGULAR, LAMA (Left Against Medical Advice), TRANSFER, EXPIRED
    
    -- Follow-up
    follow_up_instructions TEXT,
    follow_up_date DATE,
    medications_on_discharge TEXT,
    dietary_instructions TEXT,
    activity_restrictions TEXT,
    warning_signs TEXT, -- When to seek immediate care
    
    -- Emergency contact
    emergency_instructions TEXT,
    
    -- Verification
    is_finalized BOOLEAN DEFAULT FALSE,
    finalized_at TIMESTAMP WITH TIME ZONE,
    finalized_by UUID REFERENCES doctors(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_discharge_summaries_patient ON discharge_summaries(patient_id);
CREATE INDEX idx_discharge_summaries_doctor ON discharge_summaries(doctor_id);
CREATE INDEX idx_discharge_summaries_dates ON discharge_summaries(admission_date, discharge_date);
CREATE INDEX idx_discharge_summaries_number ON discharge_summaries(summary_number);

-- Patient Visit History (Comprehensive view of all interactions)
CREATE TABLE patient_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    appointment_id UUID REFERENCES appointments(id),
    
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    visit_type VARCHAR(50) NOT NULL, -- CONSULTATION, FOLLOW_UP, EMERGENCY, PROCEDURE, LAB_VISIT
    
    -- Chief complaint and vitals
    chief_complaint TEXT,
    blood_pressure VARCHAR(20),
    pulse_rate INTEGER,
    temperature DECIMAL(4,1),
    weight DECIMAL(5,2),
    spo2 INTEGER,
    respiratory_rate INTEGER,
    
    -- Clinical findings
    examination_findings TEXT,
    provisional_diagnosis TEXT,
    final_diagnosis TEXT,
    
    -- Treatment
    treatment_notes TEXT,
    
    -- References to related records
    prescription_id UUID REFERENCES prescriptions(id),
    treatment_plan_id UUID REFERENCES treatment_plans(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_patient_visits_patient ON patient_visits(patient_id);
CREATE INDEX idx_patient_visits_doctor ON patient_visits(doctor_id);
CREATE INDEX idx_patient_visits_date ON patient_visits(visit_date DESC);
CREATE INDEX idx_patient_visits_type ON patient_visits(visit_type);

-- Doctor-Patient Assignment (for tracking which doctors have treated which patients)
CREATE TABLE doctor_patient_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    
    assignment_type VARCHAR(50) DEFAULT 'TREATING', -- PRIMARY, TREATING, CONSULTING, REFERRED
    is_active BOOLEAN DEFAULT TRUE,
    
    assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_visit_date DATE,
    notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_doctor_patient UNIQUE (doctor_id, patient_id)
);

CREATE INDEX idx_assignments_doctor ON doctor_patient_assignments(doctor_id);
CREATE INDEX idx_assignments_patient ON doctor_patient_assignments(patient_id);
CREATE INDEX idx_assignments_active ON doctor_patient_assignments(is_active) WHERE is_active = TRUE;

-- Function to generate prescription number
CREATE OR REPLACE FUNCTION generate_prescription_number()
RETURNS VARCHAR AS $$
DECLARE
    new_number VARCHAR;
    date_suffix VARCHAR;
    sequence_num INTEGER;
BEGIN
    date_suffix := TO_CHAR(CURRENT_DATE, 'YYYYMMDD');
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(prescription_number FROM 11) AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM prescriptions
    WHERE prescription_number LIKE 'RX' || date_suffix || '%';
    
    new_number := 'RX' || date_suffix || LPAD(sequence_num::TEXT, 4, '0');
    
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate prescription number
CREATE OR REPLACE FUNCTION set_prescription_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.prescription_number IS NULL THEN
        NEW.prescription_number := generate_prescription_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_prescription_number
BEFORE INSERT ON prescriptions
FOR EACH ROW
EXECUTE FUNCTION set_prescription_number();

-- Function to generate discharge summary number
CREATE OR REPLACE FUNCTION generate_discharge_summary_number()
RETURNS VARCHAR AS $$
DECLARE
    new_number VARCHAR;
    date_suffix VARCHAR;
    sequence_num INTEGER;
BEGIN
    date_suffix := TO_CHAR(CURRENT_DATE, 'YYYYMMDD');
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(summary_number FROM 11) AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM discharge_summaries
    WHERE summary_number LIKE 'DS' || date_suffix || '%';
    
    new_number := 'DS' || date_suffix || LPAD(sequence_num::TEXT, 4, '0');
    
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate discharge summary number
CREATE OR REPLACE FUNCTION set_discharge_summary_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.summary_number IS NULL THEN
        NEW.summary_number := generate_discharge_summary_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_discharge_summary_number
BEFORE INSERT ON discharge_summaries
FOR EACH ROW
EXECUTE FUNCTION set_discharge_summary_number();

-- Apply updated_at trigger to new tables
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT unnest(ARRAY['patient_notes', 'patient_attachments', 'prescriptions', 
                            'prescription_items', 'treatment_plans', 'treatment_plan_milestones',
                            'discharge_summaries', 'patient_visits', 'doctor_patient_assignments'])
    LOOP
        EXECUTE format('
            DROP TRIGGER IF EXISTS update_%I_updated_at ON %I;
            CREATE TRIGGER update_%I_updated_at
            BEFORE UPDATE ON %I
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        ', t, t, t, t);
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- View: Complete Patient Medical Record
CREATE OR REPLACE VIEW v_patient_medical_record AS
SELECT 
    p.id AS patient_id,
    p.first_name || ' ' || p.last_name AS patient_name,
    p.medical_record_number,
    p.date_of_birth,
    p.gender,
    p.blood_group,
    p.allergies,
    p.chronic_conditions,
    
    -- Counts
    (SELECT COUNT(*) FROM patient_notes pn WHERE pn.patient_id = p.id AND pn.deleted_at IS NULL) AS notes_count,
    (SELECT COUNT(*) FROM patient_attachments pa WHERE pa.patient_id = p.id AND pa.deleted_at IS NULL) AS attachments_count,
    (SELECT COUNT(*) FROM prescriptions pr WHERE pr.patient_id = p.id AND pr.deleted_at IS NULL) AS prescriptions_count,
    (SELECT COUNT(*) FROM treatment_plans tp WHERE tp.patient_id = p.id AND tp.deleted_at IS NULL) AS treatment_plans_count,
    (SELECT COUNT(*) FROM appointments a WHERE a.patient_id = p.id) AS appointments_count,
    (SELECT COUNT(*) FROM lab_orders lo WHERE lo.patient_id = p.id) AS lab_orders_count,
    
    -- Last visit
    (SELECT MAX(visit_date) FROM patient_visits pv WHERE pv.patient_id = p.id) AS last_visit_date
    
FROM patients p
WHERE p.deleted_at IS NULL;

-- Comments
COMMENT ON TABLE patient_notes IS 'Doctor clinical notes about patient illness, observations, and follow-ups';
COMMENT ON TABLE patient_attachments IS 'Uploaded files including scan reports, X-rays, blood tests, prescriptions';
COMMENT ON TABLE prescriptions IS 'Medical prescriptions with medicines and dosage instructions';
COMMENT ON TABLE treatment_plans IS 'Long-term treatment plans with goals and milestones';
COMMENT ON TABLE discharge_summaries IS 'Patient discharge/exit summaries with follow-up instructions';
COMMENT ON TABLE patient_visits IS 'Record of each patient visit with vitals and clinical findings';
COMMENT ON TABLE doctor_patient_assignments IS 'Tracks which doctors are assigned to treat which patients';
