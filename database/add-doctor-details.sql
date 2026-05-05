USE medcare;

ALTER TABLE doctors
  ADD COLUMN IF NOT EXISTS age INT NULL,
  ADD COLUMN IF NOT EXISTS bio TEXT NULL,
  ADD COLUMN IF NOT EXISTS certifications JSON NULL,
  ADD COLUMN IF NOT EXISTS education JSON NULL;

UPDATE doctors
SET
  age = CASE id
    WHEN 1 THEN 49
    WHEN 2 THEN 41
    WHEN 3 THEN 54
    WHEN 4 THEN 44
    WHEN 5 THEN 36
    WHEN 6 THEN 52
    ELSE age
  END,
  bio = CASE id
    WHEN 1 THEN 'Senior cardiologist specialized in advanced heart failure management and minimally invasive interventions.'
    WHEN 2 THEN 'Neurologist focused on stroke prevention, migraine treatment, and patient-centered rehabilitation plans.'
    WHEN 3 THEN 'Orthopedic consultant with extensive experience in sports injuries and complex joint replacement surgeries.'
    WHEN 4 THEN 'Pediatric specialist known for preventive child care programs and family education initiatives.'
    WHEN 5 THEN 'General physician with strong focus on chronic disease follow-up and lifestyle medicine.'
    WHEN 6 THEN 'Ophthalmology expert in cataract surgery, glaucoma management, and retinal disorders.'
    ELSE bio
  END,
  certifications = CASE id
    WHEN 1 THEN JSON_ARRAY('American Board of Cardiology', 'Advanced Cardiac Life Support (ACLS)')
    WHEN 2 THEN JSON_ARRAY('American Board of Psychiatry and Neurology', 'Neurocritical Care Certification')
    WHEN 3 THEN JSON_ARRAY('Board Certified Orthopedic Surgeon', 'AO Trauma Advanced Certificate')
    WHEN 4 THEN JSON_ARRAY('American Board of Pediatrics', 'Pediatric Advanced Life Support (PALS)')
    WHEN 5 THEN JSON_ARRAY('Board Certified Family Medicine', 'Diabetes Care Certificate')
    WHEN 6 THEN JSON_ARRAY('American Board of Ophthalmology', 'LASIK Specialist Credential')
    ELSE certifications
  END,
  education = CASE id
    WHEN 1 THEN JSON_ARRAY('MD - Harvard Medical School', 'Fellowship - Mayo Clinic')
    WHEN 2 THEN JSON_ARRAY('MD - Johns Hopkins University', 'Residency - Stanford Health')
    WHEN 3 THEN JSON_ARRAY('MD - University of Pennsylvania', 'Fellowship - Cleveland Clinic')
    WHEN 4 THEN JSON_ARRAY('MD - University of California San Diego', 'Residency - Boston Children''s Hospital')
    WHEN 5 THEN JSON_ARRAY('MD - University of Michigan', 'Residency - MedCare Residency Program')
    WHEN 6 THEN JSON_ARRAY('MD - Duke University School of Medicine', 'Fellowship - Bascom Palmer Eye Institute')
    ELSE education
  END
WHERE id BETWEEN 1 AND 6;
