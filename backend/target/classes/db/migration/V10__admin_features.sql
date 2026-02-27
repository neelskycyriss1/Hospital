-- Admin Features Migration
-- Adds chief complaints table and chief doctor designation

-- 1. Chief Complaints table - predefined complaints admin can configure
CREATE TABLE IF NOT EXISTS chief_complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- e.g., 'General', 'Emergency', 'Chronic', etc.
    department_id UUID REFERENCES departments(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_chief_complaints_department ON chief_complaints(department_id);
CREATE INDEX IF NOT EXISTS idx_chief_complaints_category ON chief_complaints(category);
CREATE INDEX IF NOT EXISTS idx_chief_complaints_active ON chief_complaints(is_active);

-- 2. Add is_chief field to doctors table for chief doctor designation
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS is_chief BOOLEAN NOT NULL DEFAULT FALSE;

-- 3. Lab test types table for lab infrastructure
CREATE TABLE IF NOT EXISTS lab_test_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE,
    name VARCHAR(200) NOT NULL UNIQUE,
    description TEXT,
    category VARCHAR(100), -- e.g., 'Blood Test', 'Urine Test', 'Imaging', etc.
    normal_range VARCHAR(200),
    unit VARCHAR(50),
    price DECIMAL(10,2),
    turnaround_hours INTEGER DEFAULT 24,
    requires_fasting BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_lab_test_types_category ON lab_test_types(category);
CREATE INDEX IF NOT EXISTS idx_lab_test_types_active ON lab_test_types(is_active);

-- 4. Seed some common chief complaints
INSERT INTO chief_complaints (name, description, category, display_order) VALUES
    ('Fever', 'Elevated body temperature', 'General', 1),
    ('Headache', 'Pain in the head region', 'General', 2),
    ('Cough', 'Persistent coughing', 'General', 3),
    ('Cold', 'Common cold symptoms', 'General', 4),
    ('Body Pain', 'Generalized body aches', 'General', 5),
    ('Stomach Pain', 'Abdominal discomfort', 'Gastro', 6),
    ('Chest Pain', 'Pain or discomfort in chest', 'Emergency', 7),
    ('Breathing Difficulty', 'Shortness of breath', 'Emergency', 8),
    ('Skin Rash', 'Skin irritation or rash', 'Dermatology', 9),
    ('Joint Pain', 'Pain in joints', 'Orthopedic', 10),
    ('Back Pain', 'Lower or upper back pain', 'Orthopedic', 11),
    ('Eye Problem', 'Vision or eye related issues', 'Ophthalmology', 12),
    ('Ear Pain', 'Pain in the ear', 'ENT', 13),
    ('Dental Pain', 'Tooth or gum pain', 'Dental', 14),
    ('Follow-up Visit', 'Regular follow-up consultation', 'General', 15)
ON CONFLICT DO NOTHING;

-- 5. Seed some common lab test types
INSERT INTO lab_test_types (code, name, description, category, normal_range, unit, price, turnaround_hours, requires_fasting) VALUES
    ('CBC', 'Complete Blood Count (CBC)', 'Measures different components of blood', 'Blood Test', 'Various', 'cells/mcL', 500.00, 4, false),
    ('FBS', 'Blood Glucose (Fasting)', 'Measures blood sugar levels after fasting', 'Blood Test', '70-100', 'mg/dL', 200.00, 2, true),
    ('RBS', 'Blood Glucose (Random)', 'Measures blood sugar at any time', 'Blood Test', '<140', 'mg/dL', 200.00, 2, false),
    ('HBA1C', 'HbA1c', 'Average blood sugar over 3 months', 'Blood Test', '<5.7%', '%', 800.00, 24, false),
    ('LIPID', 'Lipid Profile', 'Measures cholesterol and triglycerides', 'Blood Test', 'Various', 'mg/dL', 700.00, 4, true),
    ('LFT', 'Liver Function Test (LFT)', 'Assesses liver health', 'Blood Test', 'Various', 'U/L', 900.00, 4, true),
    ('KFT', 'Kidney Function Test (KFT)', 'Assesses kidney health', 'Blood Test', 'Various', 'mg/dL', 800.00, 4, false),
    ('TFT', 'Thyroid Profile (T3, T4, TSH)', 'Measures thyroid hormones', 'Blood Test', 'Various', 'Various', 1200.00, 24, false),
    ('URINE', 'Urine Routine', 'Basic urine analysis', 'Urine Test', 'Various', 'Various', 200.00, 2, false),
    ('UCULT', 'Urine Culture', 'Detects bacterial infection in urine', 'Urine Test', 'No growth', '-', 600.00, 48, false),
    ('XRAY', 'Chest X-Ray', 'Imaging of chest area', 'Imaging', 'Normal', '-', 500.00, 2, false),
    ('ECG', 'ECG', 'Electrocardiogram for heart activity', 'Cardiology', 'Normal sinus rhythm', '-', 300.00, 1, false),
    ('USG', 'Ultrasound Abdomen', 'Imaging of abdominal organs', 'Imaging', 'Normal', '-', 1500.00, 4, true)
ON CONFLICT DO NOTHING;

-- Comments
COMMENT ON TABLE chief_complaints IS 'Predefined chief complaints that patients can select during appointment booking';
COMMENT ON TABLE lab_test_types IS 'Types of lab tests available in the hospital';
COMMENT ON COLUMN doctors.is_chief IS 'Whether this doctor is the chief/head of their department';
