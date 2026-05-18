-- Symptom checker — additive only.

CREATE TABLE IF NOT EXISTS symptom_checks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  symptoms_text TEXT NOT NULL,
  result_json JSON NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_symptom_checks_user (user_id),
  CONSTRAINT fk_symptom_checks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Optional: extend AI usage analytics (skip if column already updated)
-- ALTER TABLE ai_usage_events MODIFY COLUMN feature ENUM('chatbot', 'lab_analyzer', 'health_insights', 'symptom_checker') NOT NULL;
