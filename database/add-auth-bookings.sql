USE medcare;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('manager', 'patient', 'doctor', 'clinic', 'hospital') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users
  MODIFY COLUMN role ENUM('manager', 'patient', 'doctor', 'clinic', 'hospital') NOT NULL;

CREATE TABLE IF NOT EXISTS patient_profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  phone VARCHAR(50) NULL,
  date_of_birth DATE NULL,
  address VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_patient_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT NOT NULL,
  target_type ENUM('doctor', 'clinic', 'hospital') NOT NULL,
  target_id INT NOT NULL,
  appointment_at DATETIME NOT NULL,
  notes TEXT NULL,
  status ENUM('pending', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_booking_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS provider_profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  role_type ENUM('doctor', 'clinic', 'hospital') NOT NULL,
  entity_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_provider_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS provider_availability (
  id INT PRIMARY KEY AUTO_INCREMENT,
  target_type ENUM('doctor', 'clinic', 'hospital') NOT NULL,
  target_id INT NOT NULL,
  day_of_week TINYINT NOT NULL COMMENT '0=Sunday ... 6=Saturday',
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_provider_slot (target_type, target_id, day_of_week, start_time, end_time)
);

CREATE TABLE IF NOT EXISTS provider_unavailable_dates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  target_type ENUM('doctor', 'clinic', 'hospital') NOT NULL,
  target_id INT NOT NULL,
  unavailable_date DATE NOT NULL,
  reason VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_provider_date_off (target_type, target_id, unavailable_date)
);

INSERT IGNORE INTO users (full_name, email, password_hash, role) VALUES
('Platform Manager', 'manager@medcare.com', 'medcare_admin_salt_2026:f24c7e696be7a47e6a660084d0ad527e81c859c5f9e62e5fc4d1e234d37a38200762e1fe4a58602743659e1119092e4551ef2a539ca5ecc5d406aae44e043ea0', 'manager');
