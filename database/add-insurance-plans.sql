USE medcare;

CREATE TABLE IF NOT EXISTS insurance_plans (
  id INT PRIMARY KEY AUTO_INCREMENT,
  planName VARCHAR(255) NOT NULL,
  provider VARCHAR(255) NOT NULL,
  type ENUM('Private', 'Public') NOT NULL,
  monthlyPremium DECIMAL(10, 2) NOT NULL,
  coveragePercent INT NOT NULL,
  deductible DECIMAL(10, 2) NOT NULL,
  maxCoverage VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  benefits JSON NOT NULL,
  networkHospitals JSON NOT NULL,
  exclusions JSON NOT NULL,
  familyOption BOOLEAN NOT NULL DEFAULT FALSE
);

TRUNCATE TABLE insurance_plans;

INSERT INTO insurance_plans (id, planName, provider, type, monthlyPremium, coveragePercent, deductible, maxCoverage, description, benefits, networkHospitals, exclusions, familyOption) VALUES
(1, 'Premium Care Plus', 'HealthSecure Insurance', 'Private', 180.00, 90, 500.00, '$500,000', 'Comprehensive private plan with wide provider access and high annual limits.', JSON_ARRAY('Specialist consultations', 'Emergency services', 'Inpatient and outpatient care', 'Advanced diagnostics', 'Pharmacy discounts'), JSON_ARRAY('MedCare Central Hospital', 'MedCare Regional Medical Center', 'MedCare Vision Center'), JSON_ARRAY('Cosmetic procedures', 'Experimental treatment'), TRUE),
(2, 'Smart Family Shield', 'LifeShield Assurance', 'Private', 140.00, 80, 750.00, '$300,000', 'Balanced plan for families with strong pediatric and maternity support.', JSON_ARRAY('Family doctor visits', 'Maternity coverage', 'Pediatric care', 'Routine lab tests'), JSON_ARRAY('MedCare Children''s Hospital', 'MedCare Eastside Clinic'), JSON_ARRAY('Dental implants', 'Non-medical travel vaccinations'), TRUE),
(3, 'Essential Public Plan', 'National Health Program', 'Public', 45.00, 70, 1000.00, '$120,000', 'Affordable plan that covers core services in public and partner networks.', JSON_ARRAY('General consultations', 'Emergency stabilization', 'Basic surgeries', 'Essential medications'), JSON_ARRAY('MedCare Regional Medical Center', 'MedCare Specialty Hospital'), JSON_ARRAY('Private room upgrade', 'Elective procedures'), FALSE),
(4, 'Public Plus Care', 'Community Health Authority', 'Public', 60.00, 75, 900.00, '$160,000', 'Extended public plan with better outpatient and specialist access.', JSON_ARRAY('Primary care support', 'Specialist referrals', 'Radiology services', 'Chronic disease follow-up'), JSON_ARRAY('MedCare Central Hospital', 'MedCare Children''s Hospital'), JSON_ARRAY('Luxury inpatient services', 'Overseas treatment'), TRUE);
