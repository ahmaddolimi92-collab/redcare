const express = require("express")
const cors = require("cors")
const mysql = require("mysql2/promise")
const dotenv = require("dotenv")

dotenv.config({ path: ".env.local" })
dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const port = Number(process.env.BACKEND_PORT || 4000)

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "localhost",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "medcare",
  waitForConnections: true,
  connectionLimit: 10,
})

const fallbackInsurancePlans = [
  {
    id: 1,
    planName: "Premium Care Plus",
    provider: "HealthSecure Insurance",
    type: "Private",
    monthlyPremium: 180,
    coveragePercent: 90,
    deductible: 500,
    maxCoverage: "$500,000",
    description: "Comprehensive private plan with wide provider access and high annual limits.",
    benefits: ["Specialist consultations", "Emergency services", "Inpatient and outpatient care", "Advanced diagnostics", "Pharmacy discounts"],
    networkHospitals: ["MedCare Central Hospital", "MedCare Regional Medical Center", "MedCare Vision Center"],
    exclusions: ["Cosmetic procedures", "Experimental treatment"],
    familyOption: true,
  },
  {
    id: 2,
    planName: "Smart Family Shield",
    provider: "LifeShield Assurance",
    type: "Private",
    monthlyPremium: 140,
    coveragePercent: 80,
    deductible: 750,
    maxCoverage: "$300,000",
    description: "Balanced plan for families with strong pediatric and maternity support.",
    benefits: ["Family doctor visits", "Maternity coverage", "Pediatric care", "Routine lab tests"],
    networkHospitals: ["MedCare Children's Hospital", "MedCare Eastside Clinic"],
    exclusions: ["Dental implants", "Non-medical travel vaccinations"],
    familyOption: true,
  },
  {
    id: 3,
    planName: "Essential Public Plan",
    provider: "National Health Program",
    type: "Public",
    monthlyPremium: 45,
    coveragePercent: 70,
    deductible: 1000,
    maxCoverage: "$120,000",
    description: "Affordable plan that covers core services in public and partner networks.",
    benefits: ["General consultations", "Emergency stabilization", "Basic surgeries", "Essential medications"],
    networkHospitals: ["MedCare Regional Medical Center", "MedCare Specialty Hospital"],
    exclusions: ["Private room upgrade", "Elective procedures"],
    familyOption: false,
  },
  {
    id: 4,
    planName: "Public Plus Care",
    provider: "Community Health Authority",
    type: "Public",
    monthlyPremium: 60,
    coveragePercent: 75,
    deductible: 900,
    maxCoverage: "$160,000",
    description: "Extended public plan with better outpatient and specialist access.",
    benefits: ["Primary care support", "Specialist referrals", "Radiology services", "Chronic disease follow-up"],
    networkHospitals: ["MedCare Central Hospital", "MedCare Children's Hospital"],
    exclusions: ["Luxury inpatient services", "Overseas treatment"],
    familyOption: true,
  },
]

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "medcare-backend" })
})

app.get("/api/clinics", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, image, address, specialties, hours, doctors, phone
       FROM clinics
       ORDER BY id ASC`,
    )

    const data = rows.map((row) => ({
      ...row,
      specialties: JSON.parse(row.specialties),
    }))

    res.json(data)
  } catch (error) {
    console.error("Failed to fetch clinics:", error)
    res.status(500).json({ message: "Failed to fetch clinics" })
  }
})

app.get("/api/doctors", async (_req, res) => {
  try {
    try {
      const [rows] = await pool.query(
        `SELECT id, name, specialty, image, hospital, rating, reviews, experience, available, age, bio, certifications, education
         FROM doctors
         ORDER BY id ASC`,
      )

      const data = rows.map((row) => ({
        ...row,
        available: Boolean(row.available),
        certifications: row.certifications ? JSON.parse(row.certifications) : [],
        education: row.education ? JSON.parse(row.education) : [],
      }))

      res.json(data)
      return
    } catch {
      const [rows] = await pool.query(
        `SELECT id, name, specialty, image, hospital, rating, reviews, experience, available
         FROM doctors
         ORDER BY id ASC`,
      )

      const data = rows.map((row) => ({
        ...row,
        available: Boolean(row.available),
        certifications: [],
        education: [],
      }))

      res.json(data)
      return
    }
  } catch (error) {
    console.error("Failed to fetch doctors:", error)
    res.status(500).json({ message: "Failed to fetch doctors" })
  }
})

app.get("/api/hospitals", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, image, address, phone, beds, departments, doctors, emergency, established
       FROM hospitals
       ORDER BY id ASC`,
    )

    const data = rows.map((row) => ({
      ...row,
      departments: JSON.parse(row.departments),
      emergency: Boolean(row.emergency),
    }))

    res.json(data)
  } catch (error) {
    console.error("Failed to fetch hospitals:", error)
    res.status(500).json({ message: "Failed to fetch hospitals" })
  }
})

app.get("/api/insurance", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, logo, plans, phone, website, coverage
       FROM insurance_companies
       ORDER BY id ASC`,
    )

    const data = rows.map((row) => ({
      ...row,
      coverage: JSON.parse(row.coverage),
    }))

    res.json(data)
  } catch (error) {
    console.error("Failed to fetch insurance companies:", error)
    res.status(500).json({ message: "Failed to fetch insurance companies" })
  }
})

app.get("/api/insurance-plans", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, planName, provider, type, monthlyPremium, coveragePercent, deductible, maxCoverage, description, benefits, networkHospitals, exclusions, familyOption
       FROM insurance_plans
       ORDER BY id ASC`,
    )

    const data = rows.map((row) => ({
      ...row,
      benefits: JSON.parse(row.benefits),
      networkHospitals: JSON.parse(row.networkHospitals),
      exclusions: JSON.parse(row.exclusions),
      familyOption: Boolean(row.familyOption),
    }))

    res.json(data)
  } catch (error) {
    console.error("Failed to fetch insurance plans:", error)
    res.json(fallbackInsurancePlans)
  }
})

app.listen(port, () => {
  console.log(`MedCare backend running on http://localhost:${port}`)
})
