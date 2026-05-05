USE medcare;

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

INSERT IGNORE INTO provider_availability (target_type, target_id, day_of_week, start_time, end_time, is_active) VALUES
('doctor', 1, 1, '09:00:00', '13:00:00', TRUE),
('doctor', 1, 3, '14:00:00', '18:00:00', TRUE),
('doctor', 2, 2, '10:00:00', '15:00:00', TRUE),
('doctor', 3, 4, '08:00:00', '12:00:00', TRUE),
('clinic', 1, 1, '08:00:00', '18:00:00', TRUE),
('clinic', 1, 2, '08:00:00', '18:00:00', TRUE),
('clinic', 2, 0, '09:00:00', '17:00:00', TRUE),
('hospital', 1, 0, '00:00:00', '23:59:00', TRUE),
('hospital', 2, 0, '00:00:00', '23:59:00', TRUE);

INSERT IGNORE INTO provider_unavailable_dates (target_type, target_id, unavailable_date, reason) VALUES
('doctor', 1, '2026-03-15', 'Medical conference'),
('clinic', 2, '2026-03-20', 'Maintenance'),
('hospital', 2, '2026-03-25', 'IT systems upgrade');
