-- ============================================================
-- V15: Exit Summaries for Outpatient Consultations
-- ============================================================
-- Similar to discharge summaries but for outpatient consultations
-- Generated when a doctor completes a case/consultation

CREATE TABLE IF NOT EXISTS exit_summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    appointment_id UUID REFERENCES appointments(id),
    
    summary_number VARCHAR(50) UNIQUE,
    
    -- Consultation details
    consultation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Diagnosis
    diagnosis TEXT NOT NULL,
    secondary_diagnosis TEXT,
    
    -- Treatment summary
    treatment_given TEXT NOT NULL,
    prescription_summary TEXT, -- Summary of medications prescribed
    lab_orders_summary TEXT, -- Summary of lab tests ordered
    
    -- Follow-up
    follow_up_date DATE,
    follow_up_instructions TEXT,
    
    -- Additional information
    advice TEXT,
    clinical_notes TEXT,
    
    -- Verification
    is_finalized BOOLEAN DEFAULT FALSE,
    finalized_at TIMESTAMP WITH TIME ZONE,
    finalized_by UUID REFERENCES doctors(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_exit_summaries_patient ON exit_summaries(patient_id);
CREATE INDEX IF NOT EXISTS idx_exit_summaries_doctor ON exit_summaries(doctor_id);
CREATE INDEX IF NOT EXISTS idx_exit_summaries_appointment ON exit_summaries(appointment_id);
CREATE INDEX IF NOT EXISTS idx_exit_summaries_date ON exit_summaries(consultation_date DESC);
CREATE INDEX IF NOT EXISTS idx_exit_summaries_number ON exit_summaries(summary_number);

-- Function to generate exit summary number (create only if not exists to avoid "must be owner" when created by another user)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public' AND p.proname = 'generate_exit_summary_number'
    ) THEN
        CREATE FUNCTION generate_exit_summary_number()
        RETURNS VARCHAR(50) AS $fn$
        DECLARE
            new_number VARCHAR(50);
            counter INTEGER;
        BEGIN
            counter := 1;
            LOOP
                new_number := 'EXIT-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD(counter::TEXT, 4, '0');
                IF NOT EXISTS (SELECT 1 FROM exit_summaries WHERE summary_number = new_number) THEN
                    RETURN new_number;
                END IF;
                counter := counter + 1;
            END LOOP;
        END;
        $fn$ LANGUAGE plpgsql;
    END IF;
END $$;

-- Trigger function to auto-generate exit summary number (create only if not exists)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public' AND p.proname = 'set_exit_summary_number'
    ) THEN
        CREATE FUNCTION set_exit_summary_number()
        RETURNS TRIGGER AS $fn$
        BEGIN
            IF NEW.summary_number IS NULL THEN
                NEW.summary_number := generate_exit_summary_number();
            END IF;
            RETURN NEW;
        END;
        $fn$ LANGUAGE plpgsql;
    END IF;
END $$;

DROP TRIGGER IF EXISTS trigger_set_exit_summary_number ON exit_summaries;
CREATE TRIGGER trigger_set_exit_summary_number
BEFORE INSERT ON exit_summaries
FOR EACH ROW
EXECUTE FUNCTION set_exit_summary_number();

COMMENT ON TABLE exit_summaries IS 'Exit summaries for outpatient consultations - generated when doctor completes a case';
