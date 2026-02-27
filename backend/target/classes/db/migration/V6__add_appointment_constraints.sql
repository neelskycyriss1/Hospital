-- Add unique constraint to prevent duplicate time slot bookings
-- Only one active appointment per time slot
CREATE UNIQUE INDEX idx_appointments_unique_timeslot 
ON appointments (time_slot_id) 
WHERE time_slot_id IS NOT NULL AND status NOT IN ('CANCELLED', 'NO_SHOW');

-- Add unique constraint to prevent overlapping appointments for a doctor
-- Only one appointment per doctor per date/time combination (excluding cancelled/no-show)
CREATE UNIQUE INDEX idx_appointments_unique_doctor_slot 
ON appointments (doctor_id, appointment_date, start_time) 
WHERE status NOT IN ('CANCELLED', 'NO_SHOW');
