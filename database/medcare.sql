CREATE DATABASE IF NOT EXISTS medcare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medcare;

CREATE TABLE IF NOT EXISTS clinics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  image VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  specialties JSON NOT NULL,
  hours VARCHAR(255) NOT NULL,
  doctors INT NOT NULL,
  phone VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS doctors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  image VARCHAR(255) NOT NULL,
  hospital VARCHAR(255) NOT NULL,
  rating DECIMAL(2, 1) NOT NULL,
  reviews INT NOT NULL,
  experience VARCHAR(50) NOT NULL,
  available BOOLEAN NOT NULL,
  age INT NULL,
  bio TEXT NULL,
  certifications JSON NULL,
  education JSON NULL
);

CREATE TABLE IF NOT EXISTS hospitals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  image VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  beds INT NOT NULL,
  departments JSON NOT NULL,
  doctors INT NOT NULL,
  emergency BOOLEAN NOT NULL,
  established VARCHAR(10) NOT NULL
);

CREATE TABLE IF NOT EXISTS insurance_companies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  logo VARCHAR(255) NOT NULL,
  plans INT NOT NULL,
  phone VARCHAR(50) NOT NULL,
  website VARCHAR(255) NOT NULL,
  coverage JSON NOT NULL
);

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

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('manager', 'patient', 'doctor', 'clinic', 'hospital') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE clinics;
TRUNCATE TABLE doctors;
TRUNCATE TABLE hospitals;
TRUNCATE TABLE insurance_companies;
TRUNCATE TABLE insurance_plans;
TRUNCATE TABLE bookings;
TRUNCATE TABLE patient_profiles;
TRUNCATE TABLE provider_profiles;
TRUNCATE TABLE provider_availability;
TRUNCATE TABLE provider_unavailable_dates;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO clinics (id, name, image, address, specialties, hours, doctors, phone) VALUES
(1, 'MedCare Westside Clinic', '/images/clinic-interior.jpg', '456 Wellness Ave, West District', JSON_ARRAY('General Medicine', 'Cardiology', 'Dermatology'), 'Mon-Fri: 8:00 AM - 6:00 PM', 12, '(555) 234-5678'),
(2, 'MedCare Dental Center', '/images/clinic-2.jpg', '789 Smile Blvd, North District', JSON_ARRAY('General Dentistry', 'Orthodontics', 'Oral Surgery'), 'Mon-Sat: 9:00 AM - 7:00 PM', 8, '(555) 345-6789'),
(3, 'MedCare Children''s Clinic', '/images/clinic-3.jpg', '321 Sunshine Lane, East District', JSON_ARRAY('Pediatrics', 'Vaccinations', 'Child Psychology'), 'Mon-Fri: 8:00 AM - 5:00 PM', 10, '(555) 456-7890'),
(4, 'MedCare Vision Center', '/images/clinic-4.jpg', '654 Clear View Rd, South District', JSON_ARRAY('Ophthalmology', 'Optometry', 'LASIK'), 'Mon-Fri: 9:00 AM - 6:00 PM', 6, '(555) 567-8901'),
(5, 'MedCare Eastside Family Clinic', '/images/clinic-interior.jpg', '987 Family Way, East District', JSON_ARRAY('Family Medicine', 'Internal Medicine', 'Geriatrics'), 'Mon-Sat: 7:00 AM - 8:00 PM', 15, '(555) 678-9012');

INSERT INTO doctors (id, name, specialty, image, hospital, rating, reviews, experience, available, age, bio, certifications, education) VALUES
(1, 'Dr. Michael Chen', 'Cardiology', '/images/doctor-1.jpg', 'MedCare Central Hospital', 4.9, 328, '18 years', TRUE, 49, 'Senior cardiologist specialized in advanced heart failure management and minimally invasive interventions.', JSON_ARRAY('American Board of Cardiology', 'Advanced Cardiac Life Support (ACLS)'), JSON_ARRAY('MD - Harvard Medical School', 'Fellowship - Mayo Clinic')),
(2, 'Dr. Sarah Williams', 'Neurology', '/images/doctor-2.jpg', 'MedCare Westside Clinic', 4.8, 256, '12 years', TRUE, 41, 'Neurologist focused on stroke prevention, migraine treatment, and patient-centered rehabilitation plans.', JSON_ARRAY('American Board of Psychiatry and Neurology', 'Neurocritical Care Certification'), JSON_ARRAY('MD - Johns Hopkins University', 'Residency - Stanford Health')),
(3, 'Dr. Robert Anderson', 'Orthopedics', '/images/doctor-3.jpg', 'MedCare Central Hospital', 4.7, 412, '22 years', FALSE, 54, 'Orthopedic consultant with extensive experience in sports injuries and complex joint replacement surgeries.', JSON_ARRAY('Board Certified Orthopedic Surgeon', 'AO Trauma Advanced Certificate'), JSON_ARRAY('MD - University of Pennsylvania', 'Fellowship - Cleveland Clinic')),
(4, 'Dr. Lisa Thompson', 'Pediatrics', '/images/doctor-4.jpg', 'MedCare Children''s Center', 4.9, 189, '15 years', TRUE, 44, 'Pediatric specialist known for preventive child care programs and family education initiatives.', JSON_ARRAY('American Board of Pediatrics', 'Pediatric Advanced Life Support (PALS)'), JSON_ARRAY('MD - University of California San Diego', 'Residency - Boston Children''s Hospital')),
(5, 'Dr. David Park', 'General Medicine', '/images/doctor-5.jpg', 'MedCare Eastside Clinic', 4.6, 145, '8 years', TRUE, 36, 'General physician with strong focus on chronic disease follow-up and lifestyle medicine.', JSON_ARRAY('Board Certified Family Medicine', 'Diabetes Care Certificate'), JSON_ARRAY('MD - University of Michigan', 'Residency - MedCare Residency Program')),
(6, 'Dr. Angela Martinez', 'Ophthalmology', '/images/doctor-6.jpg', 'MedCare Vision Center', 4.8, 203, '20 years', TRUE, 52, 'Ophthalmology expert in cataract surgery, glaucoma management, and retinal disorders.', JSON_ARRAY('American Board of Ophthalmology', 'LASIK Specialist Credential'), JSON_ARRAY('MD - Duke University School of Medicine', 'Fellowship - Bascom Palmer Eye Institute'));

INSERT INTO hospitals (id, name, image, address, phone, beds, departments, doctors, emergency, established) VALUES
(1, 'MedCare Central Hospital', '/images/hospital-exterior.jpg', '123 Health Street, Central', '(555) 100-2000', 500, JSON_ARRAY('Cardiology', 'Neurology', 'Orthopedics', 'Oncology', 'General Surgery', 'ICU', 'Radiology'), 120, TRUE, '2005'),
(2, 'MedCare Regional Medical Center', '/images/hospital-2.jpg', '456 Care Blvd, Westside', '(555) 200-3000', 350, JSON_ARRAY('Internal Medicine', 'Gastroenterology', 'Pulmonology', 'Nephrology', 'ENT', 'Urology'), 85, TRUE, '2010'),
(3, 'MedCare Children''s Hospital', '/images/hospital-3.jpg', '789 Kids Lane, North District', '(555) 300-4000', 200, JSON_ARRAY('Pediatrics', 'Neonatology', 'Pediatric Surgery', 'Child Psychology', 'Pediatric Cardiology'), 60, TRUE, '2012'),
(4, 'MedCare Specialty Hospital', '/images/hospital-exterior.jpg', '321 Specialty Dr, South District', '(555) 400-5000', 150, JSON_ARRAY('Ophthalmology', 'Dermatology', 'Plastic Surgery', 'Rehabilitation'), 40, FALSE, '2015');

INSERT INTO insurance_companies (id, name, logo, plans, phone, website, coverage) VALUES
(1, 'HealthSecure Insurance', '/images/hospital-exterior.jpg', 12, '(555) 700-1000', 'https://healthsecure.example.com', JSON_ARRAY('Outpatient', 'Inpatient', 'Emergency', 'Pharmacy')),
(2, 'LifeShield Assurance', '/images/hospital-2.jpg', 9, '(555) 700-2000', 'https://lifeshield.example.com', JSON_ARRAY('Outpatient', 'Dental', 'Maternity')),
(3, 'MediTrust Partners', '/images/clinic-interior.jpg', 15, '(555) 700-3000', 'https://meditrust.example.com', JSON_ARRAY('Outpatient', 'Inpatient', 'Surgery', 'Chronic Care')),
(4, 'CarePlus Insurance', '/images/doctor-1.jpg', 7, '(555) 700-4000', 'https://careplus.example.com', JSON_ARRAY('Outpatient', 'Emergency', 'Diagnostics'));

INSERT INTO insurance_plans (id, planName, provider, type, monthlyPremium, coveragePercent, deductible, maxCoverage, description, benefits, networkHospitals, exclusions, familyOption) VALUES
(1, 'Premium Care Plus', 'HealthSecure Insurance', 'Private', 180.00, 90, 500.00, '$500,000', 'Comprehensive private plan with wide provider access and high annual limits.', JSON_ARRAY('Specialist consultations', 'Emergency services', 'Inpatient and outpatient care', 'Advanced diagnostics', 'Pharmacy discounts'), JSON_ARRAY('MedCare Central Hospital', 'MedCare Regional Medical Center', 'MedCare Vision Center'), JSON_ARRAY('Cosmetic procedures', 'Experimental treatment'), TRUE),
(2, 'Smart Family Shield', 'LifeShield Assurance', 'Private', 140.00, 80, 750.00, '$300,000', 'Balanced plan for families with strong pediatric and maternity support.', JSON_ARRAY('Family doctor visits', 'Maternity coverage', 'Pediatric care', 'Routine lab tests'), JSON_ARRAY('MedCare Children''s Hospital', 'MedCare Eastside Clinic'), JSON_ARRAY('Dental implants', 'Non-medical travel vaccinations'), TRUE),
(3, 'Essential Public Plan', 'National Health Program', 'Public', 45.00, 70, 1000.00, '$120,000', 'Affordable plan that covers core services in public and partner networks.', JSON_ARRAY('General consultations', 'Emergency stabilization', 'Basic surgeries', 'Essential medications'), JSON_ARRAY('MedCare Regional Medical Center', 'MedCare Specialty Hospital'), JSON_ARRAY('Private room upgrade', 'Elective procedures'), FALSE),
(4, 'Public Plus Care', 'Community Health Authority', 'Public', 60.00, 75, 900.00, '$160,000', 'Extended public plan with better outpatient and specialist access.', JSON_ARRAY('Primary care support', 'Specialist referrals', 'Radiology services', 'Chronic disease follow-up'), JSON_ARRAY('MedCare Central Hospital', 'MedCare Children''s Hospital'), JSON_ARRAY('Luxury inpatient services', 'Overseas treatment'), TRUE);

INSERT INTO users (id, full_name, email, password_hash, role) VALUES
(1, 'Platform Manager', 'manager@medcare.com', 'medcare_admin_salt_2026:f24c7e696be7a47e6a660084d0ad527e81c859c5f9e62e5fc4d1e234d37a38200762e1fe4a58602743659e1119092e4551ef2a539ca5ecc5d406aae44e043ea0', 'manager');

INSERT INTO provider_availability (target_type, target_id, day_of_week, start_time, end_time, is_active) VALUES
('doctor', 1, 1, '09:00:00', '13:00:00', TRUE),
('doctor', 1, 3, '14:00:00', '18:00:00', TRUE),
('doctor', 2, 2, '10:00:00', '15:00:00', TRUE),
('doctor', 3, 4, '08:00:00', '12:00:00', TRUE),
('clinic', 1, 1, '08:00:00', '18:00:00', TRUE),
('clinic', 1, 2, '08:00:00', '18:00:00', TRUE),
('clinic', 2, 0, '09:00:00', '17:00:00', TRUE),
('hospital', 1, 0, '00:00:00', '23:59:00', TRUE),
('hospital', 2, 0, '00:00:00', '23:59:00', TRUE);

INSERT INTO provider_unavailable_dates (target_type, target_id, unavailable_date, reason) VALUES
('doctor', 1, '2026-03-15', 'Medical conference'),
('clinic', 2, '2026-03-20', 'Maintenance'),
('hospital', 2, '2026-03-25', 'IT systems upgrade');
