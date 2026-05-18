-- MedCare AI features — additive only. Run once on existing medcare database.
-- Does not modify core tables (users, bookings, etc.).

CREATE TABLE IF NOT EXISTS ai_chats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  session_id VARCHAR(36) NOT NULL,
  role ENUM('user', 'assistant', 'system') NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ai_chats_user_session (user_id, session_id),
  INDEX idx_ai_chats_created (created_at),
  CONSTRAINT fk_ai_chats_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lab_analyses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  file_name VARCHAR(255) NULL,
  file_path VARCHAR(512) NULL,
  mime_type VARCHAR(100) NULL,
  extracted_text MEDIUMTEXT NULL,
  analysis_json JSON NULL,
  summary TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lab_analyses_user (user_id),
  INDEX idx_lab_analyses_created (created_at),
  CONSTRAINT fk_lab_analyses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS health_recommendations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  recommendations_json JSON NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_health_recommendations_user (user_id),
  CONSTRAINT fk_health_recommendations_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ai_usage_events (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NULL,
  feature ENUM('chatbot', 'lab_analyzer', 'health_insights') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ai_usage_feature (feature),
  INDEX idx_ai_usage_created (created_at)
);
