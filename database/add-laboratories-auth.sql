-- Run on existing MedCare DB: laboratories provider role, table, and provider_profiles extension.
-- Safe to run once; adjust if your schema already includes these changes.

CREATE TABLE IF NOT EXISTS laboratories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category ENUM('analysis', 'imaging') NOT NULL,
  name VARCHAR(255) NOT NULL,
  name_en VARCHAR(255) NULL,
  name_ar VARCHAR(255) NULL,
  image VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  services JSON NOT NULL,
  hours VARCHAR(255) NOT NULL,
  staff INT NOT NULL,
  phone VARCHAR(50) NOT NULL
);

ALTER TABLE users
  MODIFY COLUMN role ENUM('manager', 'patient', 'doctor', 'clinic', 'hospital', 'laboratory') NOT NULL;

ALTER TABLE provider_profiles
  MODIFY COLUMN role_type ENUM('doctor', 'clinic', 'hospital', 'laboratory') NOT NULL;

ALTER TABLE bookings
  MODIFY COLUMN target_type ENUM('doctor', 'clinic', 'hospital', 'laboratory') NOT NULL;

ALTER TABLE provider_availability
  MODIFY COLUMN target_type ENUM('doctor', 'clinic', 'hospital', 'laboratory') NOT NULL;

ALTER TABLE provider_unavailable_dates
  MODIFY COLUMN target_type ENUM('doctor', 'clinic', 'hospital', 'laboratory') NOT NULL;
