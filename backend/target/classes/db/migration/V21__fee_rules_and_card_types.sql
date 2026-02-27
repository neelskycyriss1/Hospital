ALTER TABLE hospital_queue ADD COLUMN IF NOT EXISTS registration_category VARCHAR(20) DEFAULT 'NORMAL';

ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_type VARCHAR(50);

ALTER TABLE payments ADD COLUMN IF NOT EXISTS invoice_id UUID;

INSERT INTO hospital_settings (id, setting_key, setting_value, description, category, is_active, created_at, updated_at)
SELECT gen_random_uuid(), 'premium_fee', '1500.00', 'Premium registration fee', 'billing', true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'premium_fee');

INSERT INTO hospital_settings (id, setting_key, setting_value, description, category, is_active, created_at, updated_at)
SELECT gen_random_uuid(), 'zero_card_waive', 'true', 'Whether zero card waives fees', 'billing', true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM hospital_settings WHERE setting_key = 'zero_card_waive');
