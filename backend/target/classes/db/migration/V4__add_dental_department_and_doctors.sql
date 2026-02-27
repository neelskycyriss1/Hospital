-- Add Dental department
INSERT INTO departments (name, description, floor_number) VALUES
    ('Dental', 'Dental care and oral health specialists', 1);

-- Create doctor users (password is 'password123' hashed with BCrypt)
-- BCrypt hash for 'password123': $2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa

-- General Medicine Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.sharma@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543001', 'DOCTOR', true, true),
    ('dr.patel@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543002', 'DOCTOR', true, true);

-- Cardiology Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.reddy@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543003', 'DOCTOR', true, true),
    ('dr.kumar@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543004', 'DOCTOR', true, true);

-- Orthopedics Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.singh@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543005', 'DOCTOR', true, true),
    ('dr.mehta@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543006', 'DOCTOR', true, true);

-- Pediatrics Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.gupta@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543007', 'DOCTOR', true, true),
    ('dr.verma@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543008', 'DOCTOR', true, true);

-- Dermatology Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.agarwal@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543009', 'DOCTOR', true, true);

-- Neurology Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.joshi@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543010', 'DOCTOR', true, true),
    ('dr.mishra@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543011', 'DOCTOR', true, true);

-- Ophthalmology Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.rao@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543012', 'DOCTOR', true, true);

-- ENT Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.nair@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543013', 'DOCTOR', true, true),
    ('dr.pillai@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543014', 'DOCTOR', true, true);

-- Dental Doctors
INSERT INTO users (email, password_hash, phone, role, is_active, is_email_verified) VALUES
    ('dr.iyer@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543015', 'DOCTOR', true, true),
    ('dr.menon@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjqQBrkNpPL5.vqzQT0R7UL1i.KPCa', '9876543016', 'DOCTOR', true, true);

-- Create doctor profiles
-- General Medicine
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Rajesh', 'Sharma', 'Internal Medicine', 'MBBS, MD', 'MCI-2010-001', 15, 500.00, 30, true
FROM users u, departments d WHERE u.email = 'dr.sharma@hospital.com' AND d.name = 'General Medicine';

INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Priya', 'Patel', 'Family Medicine', 'MBBS, DNB', 'MCI-2015-002', 10, 400.00, 25, true
FROM users u, departments d WHERE u.email = 'dr.patel@hospital.com' AND d.name = 'General Medicine';

-- Cardiology
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Venkat', 'Reddy', 'Interventional Cardiology', 'MBBS, MD, DM Cardiology', 'MCI-2005-003', 20, 1000.00, 20, true
FROM users u, departments d WHERE u.email = 'dr.reddy@hospital.com' AND d.name = 'Cardiology';

INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Amit', 'Kumar', 'Cardiac Electrophysiology', 'MBBS, MD, DM', 'MCI-2013-004', 12, 800.00, 18, true
FROM users u, departments d WHERE u.email = 'dr.kumar@hospital.com' AND d.name = 'Cardiology';

-- Orthopedics
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Harpreet', 'Singh', 'Joint Replacement', 'MBBS, MS Ortho', 'MCI-2007-005', 18, 700.00, 20, true
FROM users u, departments d WHERE u.email = 'dr.singh@hospital.com' AND d.name = 'Orthopedics';

INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Neha', 'Mehta', 'Sports Medicine', 'MBBS, DNB Ortho', 'MCI-2017-006', 8, 600.00, 22, true
FROM users u, departments d WHERE u.email = 'dr.mehta@hospital.com' AND d.name = 'Orthopedics';

-- Pediatrics
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Anita', 'Gupta', 'Neonatology', 'MBBS, MD Pediatrics', 'MCI-2011-007', 14, 600.00, 25, true
FROM users u, departments d WHERE u.email = 'dr.gupta@hospital.com' AND d.name = 'Pediatrics';

INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Sanjay', 'Verma', 'Pediatric Cardiology', 'MBBS, MD, DM', 'MCI-2014-008', 11, 700.00, 20, true
FROM users u, departments d WHERE u.email = 'dr.verma@hospital.com' AND d.name = 'Pediatrics';

-- Dermatology
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Kavita', 'Agarwal', 'Cosmetic Dermatology', 'MBBS, MD Dermatology', 'MCI-2016-009', 9, 800.00, 20, true
FROM users u, departments d WHERE u.email = 'dr.agarwal@hospital.com' AND d.name = 'Dermatology';

-- Neurology
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Deepak', 'Joshi', 'Stroke Neurology', 'MBBS, MD, DM Neurology', 'MCI-2009-010', 16, 900.00, 15, true
FROM users u, departments d WHERE u.email = 'dr.joshi@hospital.com' AND d.name = 'Neurology';

INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Rekha', 'Mishra', 'Epilepsy Specialist', 'MBBS, MD, DM', 'MCI-2012-011', 13, 850.00, 18, true
FROM users u, departments d WHERE u.email = 'dr.mishra@hospital.com' AND d.name = 'Neurology';

-- Ophthalmology
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Suresh', 'Rao', 'Cataract Surgery', 'MBBS, MS Ophthalmology', 'MCI-2003-012', 22, 600.00, 25, true
FROM users u, departments d WHERE u.email = 'dr.rao@hospital.com' AND d.name = 'Ophthalmology';

-- ENT
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Krishnan', 'Nair', 'Otology', 'MBBS, MS ENT', 'MCI-2008-013', 17, 550.00, 22, true
FROM users u, departments d WHERE u.email = 'dr.nair@hospital.com' AND d.name = 'ENT';

INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Lakshmi', 'Pillai', 'Rhinology', 'MBBS, DNB ENT', 'MCI-2018-014', 7, 500.00, 20, true
FROM users u, departments d WHERE u.email = 'dr.pillai@hospital.com' AND d.name = 'ENT';

-- Dental
INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Ramesh', 'Iyer', 'Oral Surgery', 'BDS, MDS', 'DCI-2010-015', 15, 500.00, 20, true
FROM users u, departments d WHERE u.email = 'dr.iyer@hospital.com' AND d.name = 'Dental';

INSERT INTO doctors (user_id, department_id, first_name, last_name, specialization, qualification, license_number, years_of_experience, consultation_fee, max_patients_per_day, is_available)
SELECT u.id, d.id, 'Maya', 'Menon', 'Orthodontics', 'BDS, MDS Orthodontics', 'DCI-2015-016', 10, 600.00, 18, true
FROM users u, departments d WHERE u.email = 'dr.menon@hospital.com' AND d.name = 'Dental';

-- Add doctor availability (Monday to Friday, 9 AM to 5 PM for all doctors)
INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_active)
SELECT d.id, dow.day::day_of_week, '09:00:00', '17:00:00', 15, true
FROM doctors d
CROSS JOIN (VALUES ('MONDAY'), ('TUESDAY'), ('WEDNESDAY'), ('THURSDAY'), ('FRIDAY')) AS dow(day);

-- Some doctors also work on Saturday (half day)
INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_active)
SELECT d.id, 'SATURDAY'::day_of_week, '09:00:00', '13:00:00', 15, true
FROM doctors d
WHERE d.first_name IN ('Rajesh', 'Venkat', 'Harpreet', 'Ramesh');
