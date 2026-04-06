-- Create a sequence for concurrent-safe admission number generation.
-- Starts after any existing admission numbers.
CREATE SEQUENCE IF NOT EXISTS admission_number_seq START WITH 1 INCREMENT BY 1;

-- Advance the sequence past any existing admission numbers so we don't get collisions.
DO $$
DECLARE
    max_num BIGINT;
BEGIN
    SELECT COALESCE(MAX(CAST(SUBSTRING(admission_number FROM 5) AS BIGINT)), 0)
      INTO max_num
      FROM admissions
     WHERE admission_number LIKE 'ADM-%';

    IF max_num > 0 THEN
        PERFORM setval('admission_number_seq', max_num);
    END IF;
END $$;
