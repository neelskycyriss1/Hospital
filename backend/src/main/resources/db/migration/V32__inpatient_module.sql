-- ============================================================
-- V32: In-Patient Module
-- ============================================================

-- ── Enums ────────────────────────────────────────────────────
CREATE TYPE ward_type AS ENUM ('GENERAL', 'SEMI_PRIVATE', 'PRIVATE', 'ICU', 'NICU', 'EMERGENCY');
CREATE TYPE bed_status AS ENUM ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'RESERVED');
CREATE TYPE admission_status AS ENUM ('ADMITTED', 'TRANSFERRED', 'DISCHARGED', 'DECEASED');
CREATE TYPE charge_category AS ENUM ('ROOM', 'SURGERY', 'ICU', 'EQUIPMENT', 'LAB', 'RADIOLOGY', 'MEDICATION', 'CONSULTATION', 'NURSING', 'BLOOD_BANK', 'MISC');
CREATE TYPE surgery_status AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'POSTPONED');

-- ── Wards ────────────────────────────────────────────────────
CREATE TABLE wards (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100)  NOT NULL,
    ward_type       ward_type     NOT NULL,
    department_id   UUID          REFERENCES departments(id),
    floor_number    INTEGER       NOT NULL DEFAULT 1,
    total_beds      INTEGER       NOT NULL DEFAULT 0,
    description     TEXT,
    daily_rate      NUMERIC(10,2) NOT NULL DEFAULT 0,
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   DEFAULT NOW()
);

-- ── Rooms ────────────────────────────────────────────────────
CREATE TABLE rooms (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ward_id         UUID          NOT NULL REFERENCES wards(id),
    room_number     VARCHAR(20)   NOT NULL,
    floor_number    INTEGER       NOT NULL DEFAULT 1,
    room_type       VARCHAR(50)   NOT NULL DEFAULT 'STANDARD',
    total_beds      INTEGER       NOT NULL DEFAULT 1,
    has_ac          BOOLEAN       NOT NULL DEFAULT FALSE,
    has_oxygen      BOOLEAN       NOT NULL DEFAULT FALSE,
    has_attached_bathroom BOOLEAN NOT NULL DEFAULT FALSE,
    daily_rate      NUMERIC(10,2) NOT NULL DEFAULT 0,
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   DEFAULT NOW(),
    UNIQUE(ward_id, room_number)
);

-- ── Beds ─────────────────────────────────────────────────────
CREATE TABLE beds (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id         UUID          NOT NULL REFERENCES rooms(id),
    bed_number      VARCHAR(20)   NOT NULL,
    bed_status      bed_status    NOT NULL DEFAULT 'AVAILABLE',
    bed_type        VARCHAR(50)   NOT NULL DEFAULT 'STANDARD',
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    notes           TEXT,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   DEFAULT NOW(),
    UNIQUE(room_id, bed_number)
);

-- ── Admissions ───────────────────────────────────────────────
CREATE TABLE admissions (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admission_number      VARCHAR(30)      NOT NULL UNIQUE,
    patient_id            UUID             NOT NULL REFERENCES patients(id),
    admitting_doctor_id   UUID             NOT NULL REFERENCES doctors(id),
    attending_doctor_id   UUID             REFERENCES doctors(id),
    department_id         UUID             REFERENCES departments(id),
    appointment_id        UUID             REFERENCES appointments(id),
    admission_date        TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    expected_discharge    TIMESTAMPTZ,
    actual_discharge      TIMESTAMPTZ,
    admission_type        VARCHAR(30)      NOT NULL DEFAULT 'EMERGENCY',
    status                admission_status NOT NULL DEFAULT 'ADMITTED',
    admission_reason      TEXT             NOT NULL,
    diagnosis             TEXT,
    secondary_diagnosis   TEXT,
    condition_at_admission TEXT,
    condition_at_discharge TEXT,
    discharge_type        VARCHAR(30),
    discharge_notes       TEXT,
    follow_up_date        DATE,
    follow_up_instructions TEXT,
    medications_on_discharge TEXT,
    dietary_instructions   TEXT,
    activity_restrictions  TEXT,
    insurance_provider    VARCHAR(100),
    insurance_policy_number VARCHAR(50),
    insurance_approved    BOOLEAN DEFAULT FALSE,
    total_amount          NUMERIC(12,2)    NOT NULL DEFAULT 0,
    paid_amount           NUMERIC(12,2)    NOT NULL DEFAULT 0,
    is_emergency          BOOLEAN          NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ      DEFAULT NOW(),
    deleted_at            TIMESTAMPTZ
);

CREATE INDEX idx_admissions_patient ON admissions(patient_id);
CREATE INDEX idx_admissions_status ON admissions(status);
CREATE INDEX idx_admissions_admission_date ON admissions(admission_date);
CREATE INDEX idx_admissions_number ON admissions(admission_number);

-- ── Bed Assignments (tracks transfers) ───────────────────────
CREATE TABLE bed_assignments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admission_id    UUID          NOT NULL REFERENCES admissions(id),
    bed_id          UUID          NOT NULL REFERENCES beds(id),
    assigned_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    released_at     TIMESTAMPTZ,
    transfer_reason TEXT,
    is_current      BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   DEFAULT NOW()
);

CREATE INDEX idx_bed_assignments_admission ON bed_assignments(admission_id);
CREATE INDEX idx_bed_assignments_bed ON bed_assignments(bed_id);
CREATE INDEX idx_bed_assignments_current ON bed_assignments(is_current) WHERE is_current = TRUE;

-- ── Admission Charges ────────────────────────────────────────
CREATE TABLE admission_charges (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admission_id    UUID             NOT NULL REFERENCES admissions(id),
    category        charge_category  NOT NULL,
    description     VARCHAR(255)     NOT NULL,
    quantity        INTEGER          NOT NULL DEFAULT 1,
    unit_price      NUMERIC(10,2)    NOT NULL,
    total_price     NUMERIC(12,2)    NOT NULL,
    charge_date     TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    charged_by      UUID             REFERENCES users(id),
    notes           TEXT,
    is_covered_by_insurance BOOLEAN  NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ      DEFAULT NOW()
);

CREATE INDEX idx_admission_charges_admission ON admission_charges(admission_id);
CREATE INDEX idx_admission_charges_category ON admission_charges(category);

-- ── Surgeries ────────────────────────────────────────────────
CREATE TABLE surgeries (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admission_id      UUID             NOT NULL REFERENCES admissions(id),
    surgery_name      VARCHAR(200)     NOT NULL,
    surgery_type      VARCHAR(100),
    lead_surgeon_id   UUID             NOT NULL REFERENCES doctors(id),
    anesthetist_name  VARCHAR(100),
    scheduled_date    TIMESTAMPTZ      NOT NULL,
    start_time        TIMESTAMPTZ,
    end_time          TIMESTAMPTZ,
    duration_minutes  INTEGER,
    status            surgery_status   NOT NULL DEFAULT 'SCHEDULED',
    operating_room    VARCHAR(30),
    pre_op_diagnosis  TEXT,
    post_op_diagnosis TEXT,
    procedure_notes   TEXT,
    complications     TEXT,
    blood_loss_ml     INTEGER,
    anesthesia_type   VARCHAR(50),
    estimated_cost    NUMERIC(10,2),
    actual_cost       NUMERIC(10,2),
    created_at        TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ      DEFAULT NOW()
);

CREATE INDEX idx_surgeries_admission ON surgeries(admission_id);
CREATE INDEX idx_surgeries_surgeon ON surgeries(lead_surgeon_id);
CREATE INDEX idx_surgeries_status ON surgeries(status);

-- ── Admission Vitals (periodic monitoring) ───────────────────
CREATE TABLE admission_vitals (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admission_id    UUID          NOT NULL REFERENCES admissions(id),
    recorded_by     UUID          REFERENCES users(id),
    recorded_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    temperature     NUMERIC(4,1),
    blood_pressure_systolic  INTEGER,
    blood_pressure_diastolic INTEGER,
    pulse_rate      INTEGER,
    respiratory_rate INTEGER,
    spo2            INTEGER,
    blood_sugar     NUMERIC(6,1),
    weight          NUMERIC(5,1),
    pain_scale      INTEGER,
    consciousness   VARCHAR(30),
    notes           TEXT,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   DEFAULT NOW()
);

CREATE INDEX idx_admission_vitals_admission ON admission_vitals(admission_id);

-- ── Admission Medications ────────────────────────────────────
CREATE TABLE admission_medications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admission_id    UUID          NOT NULL REFERENCES admissions(id),
    medicine_name   VARCHAR(200)  NOT NULL,
    generic_name    VARCHAR(200),
    dosage          VARCHAR(100)  NOT NULL,
    frequency       VARCHAR(100)  NOT NULL,
    route           VARCHAR(50)   NOT NULL DEFAULT 'ORAL',
    start_date      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    end_date        TIMESTAMPTZ,
    prescribed_by   UUID          REFERENCES doctors(id),
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    instructions    TEXT,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   DEFAULT NOW()
);

CREATE INDEX idx_admission_medications_admission ON admission_medications(admission_id);

-- ── Seed sample wards ────────────────────────────────────────
INSERT INTO wards (name, ward_type, floor_number, total_beds, description, daily_rate) VALUES
    ('General Ward A',     'GENERAL',      1, 20, 'Ground floor general ward',               500.00),
    ('General Ward B',     'GENERAL',      2, 20, 'Second floor general ward',                500.00),
    ('Semi-Private Ward',  'SEMI_PRIVATE', 2, 10, 'Semi-private rooms with 2 beds each',     1500.00),
    ('Private Ward',       'PRIVATE',      3,  8, 'Private single-occupancy rooms',           3000.00),
    ('ICU',                'ICU',          1,  6, 'Intensive Care Unit with monitoring',       8000.00),
    ('NICU',               'NICU',         1,  4, 'Neonatal Intensive Care Unit',            10000.00),
    ('Emergency Ward',     'EMERGENCY',    0,  8, 'Emergency admission holding area',         2000.00)
ON CONFLICT DO NOTHING;
