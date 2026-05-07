import { db } from "@/lib/db";
import { DOCTORS_FALLBACK } from "@/lib/doctors-fallback";
import { fallbackClinics, fallbackHospitals, fallbackLaboratories } from "@/lib/fallback-data";
import { insurancePlans as fallbackInsurancePlans } from "@/lib/data/insurance-plans";
import { getRegisteredClinics, getRegisteredDoctors, getRegisteredHospitals, getRegisteredInsurancePlans, getRegisteredLaboratories, mergeById, } from "@/lib/user-registered-healthcare-store";
import { normalizeLaboratory } from "@/lib/laboratory-utils";

export async function getClinics() {
    let base = [];
    try {
        const [rows] = await db.query(`SELECT id, name, image, address, specialties, hours, doctors, phone
     FROM clinics
     ORDER BY id ASC`);
        base = rows.map((row) => ({
            ...row,
            specialties: JSON.parse(row.specialties),
        }));
    }
    catch {
        base = fallbackClinics.map((row) => ({ ...row }));
    }
    const extra = await getRegisteredClinics();
    return mergeById(base, extra);
}
export async function getDoctors() {
    let base = [];
    try {
        const [rows] = await db.query(`SELECT id, name, specialty, image, hospital, rating, reviews, experience, available, age, bio, certifications, education
       FROM doctors
       ORDER BY id ASC`);
        base = rows.map((row) => ({
            ...row,
            available: Boolean(row.available),
            certifications: row.certifications ? JSON.parse(row.certifications) : [],
            education: row.education ? JSON.parse(row.education) : [],
        }));
    }
    catch {
        try {
            const [rows] = await db.query(`SELECT id, name, specialty, image, hospital, rating, reviews, experience, available
       FROM doctors
       ORDER BY id ASC`);
            base = rows.map((row) => ({
                ...row,
                available: Boolean(row.available),
                certifications: [],
                education: [],
            }));
        }
        catch {
            base = DOCTORS_FALLBACK.map((row) => ({ ...row }));
        }
    }
    const extra = await getRegisteredDoctors();
    return mergeById(base, extra);
}
export async function getLaboratories() {
    let base = [];
    try {
        const [rows] = await db.query(`SELECT id, category, name, name_en, name_ar, image, address, services, hours, staff, phone
     FROM laboratories
     ORDER BY id ASC`);
        base = rows.map((row) =>
            normalizeLaboratory({
                ...row,
                nameEn: row.name_en ?? row.name,
                nameAr: row.name_ar ?? row.name,
                services: typeof row.services === "string" ? JSON.parse(row.services) : row.services,
            }),
        );
    }
    catch {
        base = fallbackLaboratories.map((row) => normalizeLaboratory({ ...row }));
    }
    const extra = await getRegisteredLaboratories();
    const normalizedExtra = extra.map((row) => normalizeLaboratory(row));
    return mergeById(base, normalizedExtra);
}
export async function getHospitals() {
    let base = [];
    try {
        const [rows] = await db.query(`SELECT id, name, image, address, phone, beds, departments, doctors, emergency, established
     FROM hospitals
     ORDER BY id ASC`);
        base = rows.map((row) => ({
            ...row,
            departments: JSON.parse(row.departments),
            emergency: Boolean(row.emergency),
        }));
    }
    catch {
        base = fallbackHospitals.map((row) => ({ ...row }));
    }
    const extra = await getRegisteredHospitals();
    return mergeById(base, extra);
}
export async function getInsuranceCompanies() {
    try {
        const [rows] = await db.query(`SELECT id, name, logo, plans, phone, website, coverage
     FROM insurance_companies
     ORDER BY id ASC`);
        return rows.map((row) => ({
            ...row,
            coverage: JSON.parse(row.coverage),
        }));
    }
    catch {
        return [];
    }
}
export async function getInsurancePlans() {
    let base = [];
    try {
        const [rows] = await db.query(`SELECT id, planName, provider, type, monthlyPremium, coveragePercent, deductible, maxCoverage, description, benefits, networkHospitals, exclusions, familyOption
     FROM insurance_plans
     ORDER BY id ASC`);
        base = rows.map((row) => ({
            ...row,
            benefits: JSON.parse(row.benefits),
            networkHospitals: JSON.parse(row.networkHospitals),
            exclusions: JSON.parse(row.exclusions),
            familyOption: Boolean(row.familyOption),
        }));
    }
    catch {
        base = fallbackInsurancePlans.map((row) => ({ ...row }));
    }
    const extra = await getRegisteredInsurancePlans();
    return mergeById(base, extra);
}
