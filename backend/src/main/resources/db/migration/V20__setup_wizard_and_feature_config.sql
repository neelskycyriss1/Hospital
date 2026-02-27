-- ============================================================
-- V20: Setup Wizard and Feature Config
-- ============================================================
-- setup_completed: when false, Admin sees wizard on first login
-- Feature toggles and optional registration/fee keys for wizard

-- Setup completed flag (GENERAL category)
INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'setup_completed', 'false', 'BOOLEAN', 'GENERAL', 'Whether initial setup wizard has been completed'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'setup_completed');

-- Revisit waiver and registration policy (for wizard Step 3)
INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'revisit_waiver_days', '30', 'NUMBER', 'PRICING', 'Days after initial visit within which revisit fee is waived'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'revisit_waiver_days');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'new_registration_fee', '500.00', 'NUMBER', 'PRICING', 'Fee for new patient registration'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'new_registration_fee');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'revisit_fee', '300.00', 'NUMBER', 'PRICING', 'Fee for revisit after waiver window'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'revisit_fee');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'priority_fee', '400.00', 'NUMBER', 'PRICING', 'Fee for priority patients'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'priority_fee');

-- Hospital identity (wizard Step 1)
INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'hospital_type', 'DENTAL', 'STRING', 'GENERAL', 'Hospital type e.g. DENTAL, GENERAL'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'hospital_type');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'total_branches', '1', 'NUMBER', 'GENERAL', 'Total number of branches'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'total_branches');

-- Feature toggles (Phase 0b - all ON by default)
INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'lab_enabled', 'true', 'BOOLEAN', 'FEATURE', 'Enable Lab module'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'lab_enabled');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'pharmacy_enabled', 'true', 'BOOLEAN', 'FEATURE', 'Enable Pharmacy module'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'pharmacy_enabled');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'scratchpad_enabled', 'true', 'BOOLEAN', 'FEATURE', 'Enable Scratchpad in Patient 360'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'scratchpad_enabled');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'lcd_display_enabled', 'true', 'BOOLEAN', 'FEATURE', 'Enable LCD queue display'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'lcd_display_enabled');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'infrastructure_automation_enabled', 'false', 'BOOLEAN', 'FEATURE', 'Enable IRIS/X-ray auto-sync'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'infrastructure_automation_enabled');

-- Profile sections (clinic type adaptation)
INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'profile_section_dental_charting', 'true', 'BOOLEAN', 'FEATURE', 'Show dental charting in Patient 360'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'profile_section_dental_charting');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'profile_section_vital_signs', 'true', 'BOOLEAN', 'FEATURE', 'Show vital signs in Patient 360'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'profile_section_vital_signs');

INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description)
SELECT 'profile_section_gynic_history', 'false', 'BOOLEAN', 'FEATURE', 'Show gynic history in Patient 360'
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'profile_section_gynic_history');

COMMENT ON TABLE hospital_settings IS 'Hospital-wide configuration including setup wizard and feature toggles';
