-- Generate time slots for next 30 days based on doctor availability
-- This creates 15-minute slots for each doctor based on their availability schedule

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
