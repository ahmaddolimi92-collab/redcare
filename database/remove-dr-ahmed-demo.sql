-- Remove Dr. Ahmed Al-Khalid demo account from an existing MySQL `medcare` database.
-- Run after backups if needed. Adjust IDs if your data differs.

USE medcare;

DELETE FROM provider_availability WHERE target_type = 'doctor' AND target_id = 7;

DELETE FROM users WHERE email = 'dr.ahmed@medcare.com';

DELETE FROM doctors WHERE id = 7 OR name = 'Dr. Ahmed Al-Khalid';

-- Optional: remove bookings that pointed at doctor id 7 (no FK to doctors; safe to keep or delete)
-- DELETE FROM bookings WHERE target_type = 'doctor' AND target_id = 7;
