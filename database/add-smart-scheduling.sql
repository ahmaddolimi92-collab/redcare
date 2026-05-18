-- Smart appointment scheduling — additive tables only.

CREATE TABLE IF NOT EXISTS booking_notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  booking_id INT NULL,
  type ENUM('confirmation', 'reminder', 'crowd_alert', 'branch_suggestion') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  scheduled_for DATETIME NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_user (user_id, is_read),
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS patient_scheduling_preferences (
  user_id INT PRIMARY KEY,
  area VARCHAR(120) NULL COMMENT 'User district/area for nearest branch',
  preferred_test_type VARCHAR(80) NULL COMMENT 'e.g. analysis, imaging, general',
  notify_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sched_pref_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
