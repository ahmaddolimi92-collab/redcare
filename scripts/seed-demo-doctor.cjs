/**
 * One-off: insert demo doctor row + users + provider_profiles.
 * Usage: node scripts/seed-demo-doctor.cjs
 * Loads MYSQL_* from .env.local / .env (same as lib/db.js).
 */
const crypto = require("crypto");
const path = require("path");
const mysql = require("mysql2/promise");

const projectRoot = path.join(__dirname, "..");
try {
  require("dotenv").config({ path: path.join(projectRoot, ".env.local") });
  require("dotenv").config({ path: path.join(projectRoot, ".env") });
} catch {
  // dotenv optional
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const DOCTOR = {
  fullName: "Dr. Ahmed Al-Khalid",
  email: "dr.ahmed@medcare.com",
  password: "MedCare_Dr2026!",
  specialty: "Internal Medicine",
  hospitalName: "MedCare Central Hospital",
  experience: "10 years",
  image: "/images/doctor-1.jpg",
};

async function main() {
  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST ?? "localhost",
    port: Number(process.env.MYSQL_PORT ?? 3306),
    user: process.env.MYSQL_USER ?? "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE ?? "medcare",
    waitForConnections: true,
    connectionLimit: 2,
  });

  const email = DOCTOR.email.trim().toLowerCase();
  const passwordHash = hashPassword(DOCTOR.password);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing.length > 0) {
      await conn.rollback();
      console.log("User already exists:", email);
      console.log("Password (if you forgot, reset via app or delete user and re-run):", DOCTOR.password);
      return;
    }

    const [doctorResult] = await conn.query(
      `INSERT INTO doctors (name, specialty, image, hospital, rating, reviews, experience, available, age, bio, certifications, education)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        DOCTOR.fullName,
        DOCTOR.specialty,
        DOCTOR.image,
        DOCTOR.hospitalName,
        4.7,
        0,
        DOCTOR.experience,
        1,
        null,
        "Demo account — internal medicine and preventive care.",
        JSON.stringify(["Board Certified Internal Medicine"]),
        JSON.stringify(["MD — MedCare Medical School"]),
      ]
    );
    const entityId = doctorResult.insertId;

    const [userResult] = await conn.query(
      `INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'doctor')`,
      [DOCTOR.fullName, email, passwordHash]
    );
    const userId = userResult.insertId;

    await conn.query(`INSERT INTO provider_profiles (user_id, role_type, entity_id) VALUES (?, 'doctor', ?)`, [
      userId,
      entityId,
    ]);

    await conn.commit();

    console.log("OK — doctor added to list and login created.");
    console.log("---");
    console.log("Email:   ", email);
    console.log("Password:", DOCTOR.password);
    console.log("Doctor id (entity):", entityId);
    console.log("User id:", userId);
  } catch (e) {
    await conn.rollback();
    console.error("Failed:", e.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

main();
