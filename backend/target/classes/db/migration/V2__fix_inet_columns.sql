-- Fix INET columns to VARCHAR for better JPA compatibility

-- Update audit_logs table
ALTER TABLE audit_logs 
ALTER COLUMN ip_address TYPE VARCHAR(45) USING ip_address::VARCHAR(45);

-- Update refresh_tokens table
ALTER TABLE refresh_tokens 
ALTER COLUMN ip_address TYPE VARCHAR(45) USING ip_address::VARCHAR(45);
