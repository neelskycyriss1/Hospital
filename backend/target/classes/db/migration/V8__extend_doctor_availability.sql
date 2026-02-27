-- Extend doctor availability until 10:00 PM for all doctors

-- Update weekday availability (Monday to Friday) to end at 10:00 PM
UPDATE doctor_availability 
SET end_time = '22:00:00', updated_at = CURRENT_TIMESTAMP
WHERE day_of_week IN ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY')
AND end_time = '17:00:00';

-- Update Saturday availability to end at 10:00 PM (instead of 1 PM)
UPDATE doctor_availability 
SET end_time = '22:00:00', updated_at = CURRENT_TIMESTAMP
WHERE day_of_week = 'SATURDAY'
AND end_time = '13:00:00';

-- Add Sunday availability for all doctors (9 AM to 10 PM)
INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_active)
SELECT d.id, 'SUNDAY'::day_of_week, '09:00:00', '22:00:00', 15, true
FROM doctors d
ON CONFLICT (doctor_id, day_of_week, start_time) DO NOTHING;

-- Add Saturday availability for doctors who didn't have it before
INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes, is_active)
SELECT d.id, 'SATURDAY'::day_of_week, '09:00:00', '22:00:00', 15, true
FROM doctors d
WHERE NOT EXISTS (
    SELECT 1 FROM doctor_availability da 
    WHERE da.doctor_id = d.id AND da.day_of_week = 'SATURDAY'
)
ON CONFLICT (doctor_id, day_of_week, start_time) DO NOTHING;

-- Delete existing future time slots that are still available (we'll regenerate them)
DELETE FROM time_slots 
WHERE slot_date >= CURRENT_DATE 
AND is_available = TRUE;

-- Regenerate time slots for next 30 days with extended hours
DO $$
DECLARE
    avail_record RECORD;
    v_slot_date DATE;
    v_slot_start TIME;
    v_slot_end TIME;
    v_day_of_week TEXT;
BEGIN
    -- Loop through next 30 days
    FOR i IN 0..29 LOOP
        v_slot_date := CURRENT_DATE + i;
        
        -- Get day of week name
        v_day_of_week := UPPER(TO_CHAR(v_slot_date, 'DAY'));
        v_day_of_week := TRIM(v_day_of_week);
        
        -- Loop through all doctor availabilities for this day
        FOR avail_record IN 
            SELECT da.doctor_id, da.start_time, da.end_time, da.slot_duration_minutes
            FROM doctor_availability da
            WHERE da.day_of_week::TEXT = v_day_of_week
            AND da.is_active = TRUE
        LOOP
            -- Generate slots for this availability
            v_slot_start := avail_record.start_time;
            
            WHILE v_slot_start < avail_record.end_time LOOP
                v_slot_end := v_slot_start + (avail_record.slot_duration_minutes || ' minutes')::INTERVAL;
                
                -- Don't create slot if it exceeds end time
                IF v_slot_end <= avail_record.end_time THEN
                    INSERT INTO time_slots (doctor_id, slot_date, start_time, end_time, is_available, is_blocked)
                    VALUES (avail_record.doctor_id, v_slot_date, v_slot_start, v_slot_end, TRUE, FALSE)
                    ON CONFLICT (doctor_id, slot_date, start_time) DO NOTHING;
                END IF;
                
                v_slot_start := v_slot_end;
            END LOOP;
        END LOOP;
    END LOOP;
END $$;

-- Log the update
DO $$
BEGIN
    RAISE NOTICE 'Doctor availability extended to 10:00 PM for all days. Time slots regenerated for next 30 days.';
END $$;
