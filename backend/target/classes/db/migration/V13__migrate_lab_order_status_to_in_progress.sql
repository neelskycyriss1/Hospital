-- Migrate existing PROCESSING rows to IN_PROGRESS and update indexes/views
-- This runs after V12 is committed

-- Step 1: Migrate existing PROCESSING rows to IN_PROGRESS
UPDATE lab_orders SET status = 'IN_PROGRESS'::lab_order_status WHERE status = 'PROCESSING';
UPDATE lab_order_items SET status = 'IN_PROGRESS'::lab_order_status WHERE status = 'PROCESSING';

-- Step 2: Recreate the partial index to use IN_PROGRESS instead of PROCESSING
DROP INDEX IF EXISTS idx_lab_orders_pending;
CREATE INDEX idx_lab_orders_pending ON lab_orders(status, ordered_at) 
WHERE status IN ('ORDERED', 'SAMPLE_COLLECTED', 'IN_PROGRESS');

-- Step 3: Update the view to use IN_PROGRESS instead of PROCESSING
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
WHERE lo.status IN ('ORDERED', 'SAMPLE_COLLECTED', 'IN_PROGRESS')
GROUP BY lo.id, lo.order_number, lo.status, lo.ordered_at, lo.clinical_notes,
         p.id, p.first_name, p.last_name, p.medical_record_number,
         d.id, d.first_name, d.last_name
ORDER BY lo.ordered_at;