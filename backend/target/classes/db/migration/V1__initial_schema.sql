-- ============================================================
-- Hospital Management System - PostgreSQL Database Schema
-- Version: 1.0
-- Designed for scalability up to 100,000+ records
-- ============================================================

-- Enable UUID extension for generating unique identifiers
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUM TYPES
-- ============================================================

CREATE TYPE user_role AS ENUM ('PATIENT', 'DOCTOR', 'LAB_TECHNICIAN', 'ADMIN');
CREATE TYPE gender_type AS ENUM ('MALE', 'FEMALE', 'OTHER');
CREATE TYPE appointment_status AS ENUM ('SCHEDULED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
CREATE TYPE queue_status AS ENUM ('WAITING', 'CALLED', 'IN_CONSULTATION', 'COMPLETED', 'SKIPPED');
CREATE TYPE lab_order_status AS ENUM ('ORDERED', 'SAMPLE_COLLECTED', 'PROCESSING', 'COMPLETED', 'CANCELLED');
CREATE TYPE payment_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED');
CREATE TYPE payment_method AS ENUM ('CASH', 'CARD', 'UPI', 'NET_BANKING', 'WALLET');
CREATE TYPE notification_type AS ENUM ('SMS', 'EMAIL', 'PUSH', 'IN_APP');
CREATE TYPE notification_status AS ENUM ('PENDING', 'SENT', 'DELIVERED', 'FAILED');
CREATE TYPE day_of_week AS ENUM ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY');

-- ============================================================
-- CORE TABLES
-- ============================================================

-- Departments Table
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    floor_number INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_departments_name ON departments(name);
CREATE INDEX idx_departments_active ON departments(is_active) WHERE is_active = TRUE;

-- Users Table (base table for all user types)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role user_role NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    is_phone_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_users_deleted ON users(deleted_at) WHERE deleted_at IS NULL;

-- Patients Table
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender gender_type NOT NULL,
    blood_group VARCHAR(5),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    emergency_contact_name VARCHAR(200),
    emergency_contact_phone VARCHAR(20),
    medical_record_number VARCHAR(50) UNIQUE, -- Auto-generated MRN
    allergies TEXT,
    chronic_conditions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_patients_user_id ON patients(user_id);
CREATE INDEX idx_patients_mrn ON patients(medical_record_number);
CREATE INDEX idx_patients_name ON patients(last_name, first_name);
CREATE INDEX idx_patients_dob ON patients(date_of_birth);
CREATE INDEX idx_patients_deleted ON patients(deleted_at) WHERE deleted_at IS NULL;

-- Doctors Table
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES departments(id),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    specialization VARCHAR(200) NOT NULL,
    qualification VARCHAR(500),
    license_number VARCHAR(100) NOT NULL UNIQUE,
    years_of_experience INTEGER,
    consultation_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    bio TEXT,
    profile_image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE,
    max_patients_per_day INTEGER DEFAULT 30,
    avg_consultation_time_minutes INTEGER DEFAULT 15,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_doctors_user_id ON doctors(user_id);
CREATE INDEX idx_doctors_department ON doctors(department_id);
CREATE INDEX idx_doctors_specialization ON doctors(specialization);
CREATE INDEX idx_doctors_available ON doctors(is_available) WHERE is_available = TRUE;
CREATE INDEX idx_doctors_name ON doctors(last_name, first_name);
CREATE INDEX idx_doctors_deleted ON doctors(deleted_at) WHERE deleted_at IS NULL;

-- Lab Technicians Table
CREATE TABLE lab_technicians (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    qualification VARCHAR(500),
    specialization VARCHAR(200),
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_lab_techs_user_id ON lab_technicians(user_id);
CREATE INDEX idx_lab_techs_employee_id ON lab_technicians(employee_id);
CREATE INDEX idx_lab_techs_deleted ON lab_technicians(deleted_at) WHERE deleted_at IS NULL;

-- Admins Table
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    department_id UUID REFERENCES departments(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_admins_user_id ON admins(user_id);
CREATE INDEX idx_admins_employee_id ON admins(employee_id);
CREATE INDEX idx_admins_deleted ON admins(deleted_at) WHERE deleted_at IS NULL;

-- ============================================================
-- SCHEDULING & AVAILABILITY TABLES
-- ============================================================

-- Doctor Availability (Weekly Schedule)
CREATE TABLE doctor_availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    day_of_week day_of_week NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_duration_minutes INTEGER NOT NULL DEFAULT 15,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_doctor_day_slot UNIQUE (doctor_id, day_of_week, start_time)
);

CREATE INDEX idx_doctor_availability_doctor ON doctor_availability(doctor_id);
CREATE INDEX idx_doctor_availability_day ON doctor_availability(day_of_week);
CREATE INDEX idx_doctor_availability_active ON doctor_availability(is_active) WHERE is_active = TRUE;

-- Doctor Time-Off (Vacations, Leaves)
CREATE TABLE doctor_time_off (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    start_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    end_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    reason VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_doctor_time_off_doctor ON doctor_time_off(doctor_id);
CREATE INDEX idx_doctor_time_off_dates ON doctor_time_off(start_datetime, end_datetime);

-- Time Slots (Pre-generated available slots for booking)
CREATE TABLE time_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_doctor_slot UNIQUE (doctor_id, slot_date, start_time)
);

CREATE INDEX idx_time_slots_doctor ON time_slots(doctor_id);
CREATE INDEX idx_time_slots_date ON time_slots(slot_date);
CREATE INDEX idx_time_slots_available ON time_slots(is_available, slot_date) WHERE is_available = TRUE;
CREATE INDEX idx_time_slots_doctor_date ON time_slots(doctor_id, slot_date, is_available);

-- ============================================================
-- APPOINTMENTS & QUEUE TABLES
-- ============================================================

-- Appointments Table
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    time_slot_id UUID REFERENCES time_slots(id),
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status appointment_status NOT NULL DEFAULT 'SCHEDULED',
    reason_for_visit TEXT,
    notes TEXT,
    cancellation_reason TEXT,
    cancelled_by UUID REFERENCES users(id),
    cancelled_at TIMESTAMP WITH TIME ZONE,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    consultation_started_at TIMESTAMP WITH TIME ZONE,
    consultation_ended_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_doctor_date ON appointments(doctor_id, appointment_date);
CREATE INDEX idx_appointments_patient_date ON appointments(patient_id, appointment_date);
CREATE INDEX idx_appointments_slot ON appointments(time_slot_id);

-- Conflict detection: prevent double booking for same doctor at same time
CREATE UNIQUE INDEX idx_appointments_no_conflict 
ON appointments(doctor_id, appointment_date, start_time) 
WHERE status NOT IN ('CANCELLED', 'NO_SHOW');

-- Hospital Queue Table (Real-time queue management)
CREATE TABLE hospital_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id),
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    department_id UUID NOT NULL REFERENCES departments(id),
    queue_number INTEGER NOT NULL,
    queue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status queue_status NOT NULL DEFAULT 'WAITING',
    priority INTEGER DEFAULT 0, -- Higher number = higher priority
    check_in_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    called_at TIMESTAMP WITH TIME ZONE,
    consultation_started_at TIMESTAMP WITH TIME ZONE,
    consultation_ended_at TIMESTAMP WITH TIME ZONE,
    estimated_wait_minutes INTEGER,
    actual_wait_minutes INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_queue_entry UNIQUE (appointment_id)
);

CREATE INDEX idx_queue_doctor ON hospital_queue(doctor_id);
CREATE INDEX idx_queue_patient ON hospital_queue(patient_id);
CREATE INDEX idx_queue_department ON hospital_queue(department_id);
CREATE INDEX idx_queue_date ON hospital_queue(queue_date);
CREATE INDEX idx_queue_status ON hospital_queue(status);
CREATE INDEX idx_queue_doctor_date_status ON hospital_queue(doctor_id, queue_date, status);
CREATE INDEX idx_queue_department_date ON hospital_queue(department_id, queue_date, status);
CREATE INDEX idx_queue_waiting ON hospital_queue(queue_date, status, priority DESC, queue_number) 
WHERE status = 'WAITING';

-- ============================================================
-- LAB ORDERS & RESULTS TABLES
-- ============================================================

-- Lab Test Types (Master data)
CREATE TABLE lab_test_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    category VARCHAR(100),
    sample_type VARCHAR(100), -- Blood, Urine, etc.
    preparation_instructions TEXT,
    normal_range TEXT,
    turnaround_time_hours INTEGER DEFAULT 24,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lab_test_types_code ON lab_test_types(code);
CREATE INDEX idx_lab_test_types_category ON lab_test_types(category);
CREATE INDEX idx_lab_test_types_active ON lab_test_types(is_active) WHERE is_active = TRUE;

-- Lab Orders Table
CREATE TABLE lab_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) NOT NULL UNIQUE,
    patient_id UUID NOT NULL REFERENCES patients(id),
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    appointment_id UUID REFERENCES appointments(id),
    status lab_order_status NOT NULL DEFAULT 'ORDERED',
    priority INTEGER DEFAULT 0,
    clinical_notes TEXT,
    ordered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    sample_collected_at TIMESTAMP WITH TIME ZONE,
    sample_collected_by UUID REFERENCES lab_technicians(id),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lab_orders_number ON lab_orders(order_number);
CREATE INDEX idx_lab_orders_patient ON lab_orders(patient_id);
CREATE INDEX idx_lab_orders_doctor ON lab_orders(doctor_id);
CREATE INDEX idx_lab_orders_appointment ON lab_orders(appointment_id);
CREATE INDEX idx_lab_orders_status ON lab_orders(status);
CREATE INDEX idx_lab_orders_ordered_at ON lab_orders(ordered_at);
CREATE INDEX idx_lab_orders_pending ON lab_orders(status, ordered_at) 
WHERE status IN ('ORDERED', 'SAMPLE_COLLECTED', 'PROCESSING');

-- Lab Order Items (Individual tests in an order)
CREATE TABLE lab_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_order_id UUID NOT NULL REFERENCES lab_orders(id) ON DELETE CASCADE,
    lab_test_type_id UUID NOT NULL REFERENCES lab_test_types(id),
    status lab_order_status NOT NULL DEFAULT 'ORDERED',
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lab_order_items_order ON lab_order_items(lab_order_id);
CREATE INDEX idx_lab_order_items_test ON lab_order_items(lab_test_type_id);
CREATE INDEX idx_lab_order_items_status ON lab_order_items(status);

-- Lab Results Table
CREATE TABLE lab_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lab_order_item_id UUID NOT NULL REFERENCES lab_order_items(id) ON DELETE CASCADE,
    lab_technician_id UUID REFERENCES lab_technicians(id),
    result_value TEXT,
    result_unit VARCHAR(50),
    reference_range VARCHAR(100),
    is_abnormal BOOLEAN DEFAULT FALSE,
    interpretation TEXT,
    verified_by UUID REFERENCES lab_technicians(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    file_url VARCHAR(500), -- For X-rays, scans, etc.
    file_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lab_results_order_item ON lab_results(lab_order_item_id);
CREATE INDEX idx_lab_results_technician ON lab_results(lab_technician_id);
CREATE INDEX idx_lab_results_abnormal ON lab_results(is_abnormal) WHERE is_abnormal = TRUE;

-- ============================================================
-- PAYMENTS TABLE
-- ============================================================

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    appointment_id UUID REFERENCES appointments(id),
    lab_order_id UUID REFERENCES lab_orders(id),
    transaction_id VARCHAR(100) UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    payment_method payment_method NOT NULL,
    status payment_status NOT NULL DEFAULT 'PENDING',
    description TEXT,
    payment_gateway_response JSONB,
    paid_at TIMESTAMP WITH TIME ZONE,
    refunded_at TIMESTAMP WITH TIME ZONE,
    refund_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_patient ON payments(patient_id);
CREATE INDEX idx_payments_appointment ON payments(appointment_id);
CREATE INDEX idx_payments_lab_order ON payments(lab_order_id);
CREATE INDEX idx_payments_transaction ON payments(transaction_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_date ON payments(paid_at);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional metadata (appointment_id, lab_order_id, etc.)
    status notification_status NOT NULL DEFAULT 'PENDING',
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    failed_reason TEXT,
    retry_count INTEGER DEFAULT 0,
    scheduled_for TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_scheduled ON notifications(scheduled_for, status) 
WHERE status = 'PENDING' AND scheduled_for IS NOT NULL;
CREATE INDEX idx_notifications_user_created ON notifications(user_id, created_at DESC);

-- ============================================================
-- AUDIT LOG TABLE (For tracking important changes)
-- ============================================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- ============================================================
-- REFRESH TOKENS TABLE (For authentication)
-- ============================================================

CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    device_info TEXT,
    ip_address INET,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token_hash);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at) WHERE revoked_at IS NULL;

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to all tables with updated_at column
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('
            CREATE TRIGGER update_%I_updated_at
            BEFORE UPDATE ON %I
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        ', t, t);
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate queue number for the day
CREATE OR REPLACE FUNCTION generate_queue_number(p_doctor_id UUID, p_date DATE)
RETURNS INTEGER AS $$
DECLARE
    next_number INTEGER;
BEGIN
    SELECT COALESCE(MAX(queue_number), 0) + 1 INTO next_number
    FROM hospital_queue
    WHERE doctor_id = p_doctor_id AND queue_date = p_date;
    
    RETURN next_number;
END;
$$ LANGUAGE plpgsql;

-- Function to generate medical record number
CREATE OR REPLACE FUNCTION generate_mrn()
RETURNS VARCHAR AS $$
DECLARE
    new_mrn VARCHAR;
    year_suffix VARCHAR;
    sequence_num INTEGER;
BEGIN
    year_suffix := TO_CHAR(CURRENT_DATE, 'YY');
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(medical_record_number FROM 4) AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM patients
    WHERE medical_record_number LIKE 'MR' || year_suffix || '%';
    
    new_mrn := 'MR' || year_suffix || LPAD(sequence_num::TEXT, 6, '0');
    
    RETURN new_mrn;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate MRN for new patients
CREATE OR REPLACE FUNCTION set_patient_mrn()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.medical_record_number IS NULL THEN
        NEW.medical_record_number := generate_mrn();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_patient_mrn
BEFORE INSERT ON patients
FOR EACH ROW
EXECUTE FUNCTION set_patient_mrn();

-- Function to generate lab order number
CREATE OR REPLACE FUNCTION generate_lab_order_number()
RETURNS VARCHAR AS $$
DECLARE
    new_order_number VARCHAR;
    date_suffix VARCHAR;
    sequence_num INTEGER;
BEGIN
    date_suffix := TO_CHAR(CURRENT_DATE, 'YYYYMMDD');
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(order_number FROM 11) AS INTEGER)), 0) + 1
    INTO sequence_num
    FROM lab_orders
    WHERE order_number LIKE 'LO' || date_suffix || '%';
    
    new_order_number := 'LO' || date_suffix || LPAD(sequence_num::TEXT, 4, '0');
    
    RETURN new_order_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate lab order number
CREATE OR REPLACE FUNCTION set_lab_order_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.order_number IS NULL THEN
        NEW.order_number := generate_lab_order_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_lab_order_number
BEFORE INSERT ON lab_orders
FOR EACH ROW
EXECUTE FUNCTION set_lab_order_number();

-- ============================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================

-- Insert sample departments
INSERT INTO departments (name, description, floor_number) VALUES
    ('General Medicine', 'General medical consultations and treatments', 1),
    ('Cardiology', 'Heart and cardiovascular system specialists', 2),
    ('Orthopedics', 'Bone, joint, and muscle specialists', 2),
    ('Pediatrics', 'Child healthcare specialists', 1),
    ('Dermatology', 'Skin specialists', 3),
    ('Neurology', 'Brain and nervous system specialists', 3),
    ('Ophthalmology', 'Eye specialists', 3),
    ('ENT', 'Ear, Nose, and Throat specialists', 2),
    ('Laboratory', 'Diagnostic laboratory services', 0),
    ('Radiology', 'X-ray and imaging services', 0);

-- Insert sample lab test types
INSERT INTO lab_test_types (name, code, category, sample_type, price, turnaround_time_hours) VALUES
    ('Complete Blood Count', 'CBC', 'Hematology', 'Blood', 300.00, 4),
    ('Blood Glucose Fasting', 'BGF', 'Biochemistry', 'Blood', 100.00, 2),
    ('Blood Glucose PP', 'BGPP', 'Biochemistry', 'Blood', 100.00, 2),
    ('Lipid Profile', 'LIPID', 'Biochemistry', 'Blood', 500.00, 6),
    ('Liver Function Test', 'LFT', 'Biochemistry', 'Blood', 600.00, 8),
    ('Kidney Function Test', 'KFT', 'Biochemistry', 'Blood', 500.00, 6),
    ('Thyroid Profile', 'THYROID', 'Endocrinology', 'Blood', 700.00, 24),
    ('Urine Routine', 'URINE', 'Urinalysis', 'Urine', 150.00, 2),
    ('Chest X-Ray', 'CXR', 'Radiology', 'N/A', 400.00, 1),
    ('ECG', 'ECG', 'Cardiology', 'N/A', 200.00, 1),
    ('HbA1c', 'HBA1C', 'Biochemistry', 'Blood', 450.00, 24),
    ('Vitamin D', 'VITD', 'Biochemistry', 'Blood', 1200.00, 48),
    ('Vitamin B12', 'VITB12', 'Biochemistry', 'Blood', 800.00, 48),
    ('COVID-19 RT-PCR', 'COVID', 'Microbiology', 'Swab', 500.00, 24),
    ('Dengue NS1', 'DENGUE', 'Serology', 'Blood', 600.00, 4);

-- ============================================================
-- VIEWS (For common queries)
-- ============================================================

-- View: Today's queue with patient and doctor details
CREATE OR REPLACE VIEW v_todays_queue AS
SELECT 
    hq.id AS queue_id,
    hq.queue_number,
    hq.status AS queue_status,
    hq.priority,
    hq.check_in_time,
    hq.estimated_wait_minutes,
    p.id AS patient_id,
    p.first_name AS patient_first_name,
    p.last_name AS patient_last_name,
    p.medical_record_number,
    d.id AS doctor_id,
    d.first_name AS doctor_first_name,
    d.last_name AS doctor_last_name,
    d.specialization,
    dept.id AS department_id,
    dept.name AS department_name,
    a.id AS appointment_id,
    a.reason_for_visit
FROM hospital_queue hq
JOIN patients p ON hq.patient_id = p.id
JOIN doctors d ON hq.doctor_id = d.id
JOIN departments dept ON hq.department_id = dept.id
JOIN appointments a ON hq.appointment_id = a.id
WHERE hq.queue_date = CURRENT_DATE
ORDER BY hq.priority DESC, hq.queue_number;

-- View: Doctor's pending lab orders
CREATE OR REPLACE VIEW v_doctor_pending_lab_orders AS
SELECT 
    lo.id AS lab_order_id,
    lo.order_number,
    lo.status AS order_status,
    lo.ordered_at,
    lo.clinical_notes,
    p.id AS patient_id,
    p.first_name AS patient_first_name,
    p.last_name AS patient_last_name,
    p.medical_record_number,
    d.id AS doctor_id,
    d.first_name AS doctor_first_name,
    d.last_name AS doctor_last_name,
    STRING_AGG(ltt.name, ', ') AS tests_ordered
FROM lab_orders lo
JOIN patients p ON lo.patient_id = p.id
JOIN doctors d ON lo.doctor_id = d.id
JOIN lab_order_items loi ON lo.id = loi.lab_order_id
JOIN lab_test_types ltt ON loi.lab_test_type_id = ltt.id
WHERE lo.status IN ('ORDERED', 'SAMPLE_COLLECTED', 'PROCESSING')
GROUP BY lo.id, lo.order_number, lo.status, lo.ordered_at, lo.clinical_notes,
         p.id, p.first_name, p.last_name, p.medical_record_number,
         d.id, d.first_name, d.last_name
ORDER BY lo.ordered_at;

-- View: Patient appointment history
CREATE OR REPLACE VIEW v_patient_appointments AS
SELECT 
    a.id AS appointment_id,
    a.appointment_date,
    a.start_time,
    a.end_time,
    a.status,
    a.reason_for_visit,
    a.notes,
    p.id AS patient_id,
    p.first_name AS patient_first_name,
    p.last_name AS patient_last_name,
    d.id AS doctor_id,
    d.first_name AS doctor_first_name,
    d.last_name AS doctor_last_name,
    d.specialization,
    dept.name AS department_name
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN doctors d ON a.doctor_id = d.id
JOIN departments dept ON d.department_id = dept.id
ORDER BY a.appointment_date DESC, a.start_time DESC;

-- ============================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================

COMMENT ON TABLE users IS 'Base user table for authentication - stores credentials for all user types';
COMMENT ON TABLE patients IS 'Patient profile information including medical history';
COMMENT ON TABLE doctors IS 'Doctor profile information including specialization and fees';
COMMENT ON TABLE appointments IS 'Scheduled appointments between patients and doctors';
COMMENT ON TABLE hospital_queue IS 'Real-time queue management for patient consultations';
COMMENT ON TABLE lab_orders IS 'Lab test orders placed by doctors for patients';
COMMENT ON TABLE lab_results IS 'Results of lab tests with values and interpretations';
COMMENT ON TABLE payments IS 'Payment transactions for consultations and lab tests';
COMMENT ON TABLE notifications IS 'System notifications sent to users';
COMMENT ON TABLE time_slots IS 'Pre-generated available booking slots for doctors';
COMMENT ON TABLE doctor_availability IS 'Weekly recurring availability schedule for doctors';
