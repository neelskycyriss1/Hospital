-- ============================================================
-- V19: Hospital Settings and Pricing Configuration
-- ============================================================
-- Creates hospital-wide configuration settings including:
-- - Default doctor consultation fees
-- - Treatment plan pricing
-- - Discount percentages
-- - Tax rates

-- Hospital Settings Table (Key-Value configuration store)
CREATE TABLE IF NOT EXISTS hospital_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    setting_type VARCHAR(50) NOT NULL DEFAULT 'STRING', -- STRING, NUMBER, BOOLEAN, JSON
    category VARCHAR(50) NOT NULL DEFAULT 'GENERAL', -- GENERAL, PRICING, DISCOUNT, TAX, NOTIFICATION
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_hospital_settings_key ON hospital_settings(setting_key);
CREATE INDEX IF NOT EXISTS idx_hospital_settings_category ON hospital_settings(category);

-- Add pricing columns to department_treatment_templates
ALTER TABLE department_treatment_templates 
ADD COLUMN IF NOT EXISTS base_price DECIMAL(10, 2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS price_per_session DECIMAL(10, 2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS total_sessions INTEGER DEFAULT 1;

-- Insert default hospital settings (skip if key already exists)
INSERT INTO hospital_settings (setting_key, setting_value, setting_type, category, description) VALUES
-- General Settings
('hospital_name', 'Hospital Management System', 'STRING', 'GENERAL', 'Hospital name displayed across the system'),
('hospital_address', '', 'STRING', 'GENERAL', 'Hospital full address'),
('hospital_phone', '', 'STRING', 'GENERAL', 'Hospital contact phone'),
('hospital_email', '', 'STRING', 'GENERAL', 'Hospital contact email'),
('hospital_registration_number', '', 'STRING', 'GENERAL', 'Hospital registration/license number'),

-- Pricing Settings
('default_consultation_fee', '500.00', 'NUMBER', 'PRICING', 'Default consultation fee for new doctors'),
('emergency_consultation_fee', '1000.00', 'NUMBER', 'PRICING', 'Emergency consultation fee'),
('follow_up_consultation_fee', '300.00', 'NUMBER', 'PRICING', 'Follow-up consultation fee (reduced rate)'),
('minimum_lab_test_fee', '100.00', 'NUMBER', 'PRICING', 'Minimum fee for any lab test'),

-- Discount Settings
('senior_citizen_discount_percent', '10', 'NUMBER', 'DISCOUNT', 'Discount percentage for senior citizens (65+)'),
('child_discount_percent', '5', 'NUMBER', 'DISCOUNT', 'Discount percentage for children (under 12)'),
('follow_up_discount_percent', '40', 'NUMBER', 'DISCOUNT', 'Discount percentage for follow-up visits'),
('bulk_lab_test_discount_percent', '15', 'NUMBER', 'DISCOUNT', 'Discount for ordering 5+ lab tests'),
('treatment_plan_prepay_discount_percent', '10', 'NUMBER', 'DISCOUNT', 'Discount for prepaying full treatment plan'),

-- Tax Settings
('gst_rate_percent', '18', 'NUMBER', 'TAX', 'GST rate percentage on services'),
('gst_applicable', 'false', 'BOOLEAN', 'TAX', 'Whether GST is applicable on bills'),
('gst_registration_number', '', 'STRING', 'TAX', 'Hospital GST registration number'),

-- Notification Settings
('sms_enabled', 'true', 'BOOLEAN', 'NOTIFICATION', 'Enable SMS notifications'),
('whatsapp_enabled', 'true', 'BOOLEAN', 'NOTIFICATION', 'Enable WhatsApp notifications'),
('email_enabled', 'true', 'BOOLEAN', 'NOTIFICATION', 'Enable email notifications'),
('appointment_reminder_hours', '24', 'NUMBER', 'NOTIFICATION', 'Hours before appointment to send reminder')
ON CONFLICT (setting_key) DO NOTHING;

COMMENT ON TABLE hospital_settings IS 'Hospital-wide configuration settings for pricing, discounts, tax, and notifications';
COMMENT ON COLUMN hospital_settings.setting_type IS 'Data type of the setting value: STRING, NUMBER, BOOLEAN, JSON';
COMMENT ON COLUMN hospital_settings.category IS 'Category for grouping settings: GENERAL, PRICING, DISCOUNT, TAX, NOTIFICATION';
