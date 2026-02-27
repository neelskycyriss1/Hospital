-- Add REPORT_READY to lab_order_status type
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'REPORT_READY' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'lab_order_status')) THEN
        ALTER TYPE lab_order_status ADD VALUE 'REPORT_READY' AFTER 'COMPLETED';
    END IF;
END$$;

-- Add report fields to lab_orders
ALTER TABLE lab_orders ADD COLUMN IF NOT EXISTS report_url VARCHAR(500);
ALTER TABLE lab_orders ADD COLUMN IF NOT EXISTS report_notes TEXT;
ALTER TABLE lab_orders ADD COLUMN IF NOT EXISTS report_ready_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE lab_orders ADD COLUMN IF NOT EXISTS reviewed_by_doctor BOOLEAN DEFAULT FALSE;
ALTER TABLE lab_orders ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE;
