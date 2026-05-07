import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSessionToken, getSessionCookieName, hashPassword } from "@/lib/auth";
import { addOfflineUser, removeOfflineUserByEmail, } from "@/lib/offline-auth-store";
import { appendRegisteredClinic, appendRegisteredDoctor, appendRegisteredHospital, appendRegisteredInsurancePlan, appendRegisteredLaboratory, } from "@/lib/user-registered-healthcare-store";
import { normalizeServicesArray } from "@/lib/laboratory-services";
function isEmailDuplicateError(dbError) {
    if (dbError?.code !== "ER_DUP_ENTRY")
        return false;
    const sm = String(dbError.sqlMessage || "").toLowerCase();
    return sm.includes("email") || sm.includes("users.") || /for key [`']?email[`']?/i.test(dbError.sqlMessage || "");
}
export async function POST(request) {
    try {
        const body = (await request.json());
        const profile = body.profile ?? {};
        if (body.role === "insurance") {
            const org = profile.organizationName?.trim();
            if (!org) {
                return NextResponse.json({ message: "Company name is required." }, { status: 400 });
            }
            const type = profile.planType === "Public" ? "Public" : "Private";
            const phone = profile.phone?.trim() || "(000) 000-0000";
            const website = profile.website?.trim() || "https://example.com";
            const planId = Date.now();
            const plan = {
                id: planId,
                planName: `${org} — Standard`,
                provider: org,
                type,
                monthlyPremium: 120,
                coveragePercent: 75,
                deductible: 400,
                maxCoverage: "Per policy agreement",
                description: `Medical coverage offered by ${org}.`,
                benefits: ["Consultations", "Hospital care", "Emergency", "Pharmacy"],
                networkHospitals: ["MedCare Central Hospital", "MedCare Regional Medical Center"],
                exclusions: ["Experimental treatments", "Cosmetic procedures"],
                familyOption: false,
            };
            let offlineMode = false;
            try {
                const logo = "/images/hospital-exterior.jpg";
                const coverage = JSON.stringify(["Outpatient", "Inpatient", "Emergency"]);
                await db.query(`INSERT INTO insurance_companies (name, logo, plans, phone, website, coverage) VALUES (?, ?, ?, ?, ?, ?)`, [org, logo, 1, phone, website, coverage]);
                await db.query(`INSERT INTO insurance_plans (planName, provider, type, monthlyPremium, coveragePercent, deductible, maxCoverage, description, benefits, networkHospitals, exclusions, familyOption) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                    plan.planName,
                    plan.provider,
                    plan.type,
                    plan.monthlyPremium,
                    plan.coveragePercent,
                    plan.deductible,
                    plan.maxCoverage,
                    plan.description,
                    JSON.stringify(plan.benefits),
                    JSON.stringify(plan.networkHospitals),
                    JSON.stringify(plan.exclusions),
                    plan.familyOption,
                ]);
            }
            catch {
                offlineMode = true;
                await appendRegisteredInsurancePlan(plan);
            }
            return NextResponse.json({ success: true, role: "insurance", offlineMode });
        }
        const fullName = body.fullName?.trim();
        const email = body.email?.trim().toLowerCase();
        const password = body.password ?? "";
        const passwordHash = hashPassword(password);
        const allowedRoles = ["patient", "doctor", "clinic", "hospital", "laboratory"];
        const role = allowedRoles.includes(body.role) ? body.role : "patient";
        let entityId = Number(body.entityId);
        if (!fullName || !email || password.length < 6) {
            return NextResponse.json({ message: "Please provide valid name, email, and password (6+ chars)." }, { status: 400 });
        }
        let userId = -Date.now();
        let offlineMode = false;
        let createdOffline = false;
        try {
            const [existing] = await db.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
            if (existing.length > 0) {
                return NextResponse.json({
                    message: "This email is already registered in the database. Sign in or choose a different email.",
                }, { status: 409 });
            }
            await removeOfflineUserByEmail(email);
            if (role !== "patient") {
                if (!Number.isInteger(entityId) || entityId <= 0) {
                    if (role === "doctor") {
                        const specialty = profile.specialty?.trim() || "General Medicine";
                        const hospitalName = profile.hospitalName?.trim() || "MedCare General Hospital";
                        const experience = profile.experience?.trim() || "1 year";
                        const [doctorResult] = await db.query(`INSERT INTO doctors (name, specialty, image, hospital, rating, reviews, experience, available, age, bio, certifications, education)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                            fullName,
                            specialty,
                            "/images/doctor-1.jpg",
                            hospitalName,
                            4.5,
                            0,
                            experience,
                            true,
                            null,
                            null,
                            JSON.stringify([]),
                            JSON.stringify([]),
                        ]);
                        entityId = doctorResult.insertId;
                    }
                    else if (role === "clinic") {
                        const clinicName = profile.organizationName?.trim() || `${fullName} Clinic`;
                        const address = profile.address?.trim() || "Address not provided";
                        const phone = profile.phone?.trim() || "(000) 000-0000";
                        const specialties = (profile.specialties ?? "")
                            .split(",")
                            .map((item) => item.trim())
                            .filter(Boolean);
                        const hours = profile.hours?.trim() || "Mon-Fri: 9:00 AM - 5:00 PM";
                        const doctorsCount = Number.isInteger(profile.doctorsCount) && Number(profile.doctorsCount) > 0
                            ? Number(profile.doctorsCount)
                            : 1;
                        const [clinicResult] = await db.query(`INSERT INTO clinics (name, image, address, specialties, hours, doctors, phone)
               VALUES (?, ?, ?, ?, ?, ?, ?)`, [
                            clinicName,
                            "/images/clinic-interior.jpg",
                            address,
                            JSON.stringify(specialties.length > 0 ? specialties : ["General Medicine"]),
                            hours,
                            doctorsCount,
                            phone,
                        ]);
                        entityId = clinicResult.insertId;
                    }
                    else if (role === "laboratory") {
                        const category = profile.labCategory === "imaging" ? "imaging" : "analysis";
                        const nameEn = profile.organizationName?.trim() || `${fullName} Laboratory`;
                        const nameAr = profile.nameAr?.trim() || nameEn;
                        const address = profile.address?.trim() || "Address not provided";
                        const phone = profile.phone?.trim() || "(000) 000-0000";
                        const hours = profile.hours?.trim() || "Mon-Fri: 9:00 AM - 5:00 PM";
                        const staff = Number.isInteger(profile.staffCount) && Number(profile.staffCount) > 0
                            ? Number(profile.staffCount)
                            : 5;
                        const tokens = (profile.labServices ?? profile.services ?? "")
                            .split(",")
                            .map((item) => item.trim())
                            .filter(Boolean);
                        let services = normalizeServicesArray(tokens);
                        if (services.length === 0) {
                            services = category === "imaging"
                                ? ["mri", "ultrasound"]
                                : ["clinical_chemistry", "hematology"];
                        }
                        const labImage = profile.image?.trim() || "/images/laboratories/lab-amal-complex.png";
                        const [labResult] = await db.query(`INSERT INTO laboratories (category, name, name_en, name_ar, image, address, services, hours, staff, phone)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                            category,
                            nameEn,
                            nameEn,
                            nameAr,
                            labImage,
                            address,
                            JSON.stringify(services),
                            hours,
                            staff,
                            phone,
                        ]);
                        entityId = labResult.insertId;
                    }
                    else {
                        const hospitalName = profile.organizationName?.trim() || `${fullName} Hospital`;
                        const address = profile.address?.trim() || "Address not provided";
                        const phone = profile.phone?.trim() || "(000) 000-0000";
                        const departments = (profile.departments ?? "")
                            .split(",")
                            .map((item) => item.trim())
                            .filter(Boolean);
                        const doctorsCount = Number.isInteger(profile.doctorsCount) && Number(profile.doctorsCount) > 0
                            ? Number(profile.doctorsCount)
                            : 10;
                        const beds = Number.isInteger(profile.beds) && Number(profile.beds) > 0
                            ? Number(profile.beds)
                            : 100;
                        const emergency = Boolean(profile.emergency);
                        const established = profile.established?.trim() || String(new Date().getFullYear());
                        const [hospitalResult] = await db.query(`INSERT INTO hospitals (name, image, address, phone, beds, departments, doctors, emergency, established)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                            hospitalName,
                            "/images/hospital-exterior.jpg",
                            address,
                            phone,
                            beds,
                            JSON.stringify(departments.length > 0 ? departments : ["General Medicine"]),
                            doctorsCount,
                            emergency,
                            established,
                        ]);
                        entityId = hospitalResult.insertId;
                    }
                }
            }
            const [result] = await db.query(`INSERT INTO users (full_name, email, password_hash, role)
         VALUES (?, ?, ?, ?)`, [fullName, email, passwordHash, role]);
            userId = result.insertId;
            if (role === "patient") {
                await db.query(`INSERT INTO patient_profiles (user_id)
           VALUES (?)`, [userId]);
            }
            else {
                await db.query(`INSERT INTO provider_profiles (user_id, role_type, entity_id)
           VALUES (?, ?, ?)`, [userId, role, entityId]);
            }
        }
        catch (dbError) {
            if (isEmailDuplicateError(dbError)) {
                return NextResponse.json({
                    message: "This email is already registered. Sign in or use a different email.",
                }, { status: 409 });
            }
            offlineMode = true;
            await removeOfflineUserByEmail(email);
            let providerEntityId;
            if (role === "doctor") {
                providerEntityId = Date.now();
                const specialty = profile.specialty?.trim() || "General Medicine";
                const hospitalName = profile.hospitalName?.trim() || "MedCare General Hospital";
                const experience = profile.experience?.trim() || "1 year";
                await appendRegisteredDoctor({
                    id: providerEntityId,
                    name: fullName,
                    specialty,
                    image: "/images/doctor-1.jpg",
                    hospital: hospitalName,
                    rating: 4.5,
                    reviews: 0,
                    experience,
                    available: true,
                    age: null,
                    bio: null,
                    certifications: [],
                    education: [],
                });
            }
            else if (role === "clinic") {
                providerEntityId = Date.now();
                const clinicName = profile.organizationName?.trim() || `${fullName} Clinic`;
                const address = profile.address?.trim() || "Address not provided";
                const phone = profile.phone?.trim() || "(000) 000-0000";
                const specialties = (profile.specialties ?? "")
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean);
                const hours = profile.hours?.trim() || "Mon-Fri: 9:00 AM - 5:00 PM";
                const doctorsCount = Number.isInteger(profile.doctorsCount) && Number(profile.doctorsCount) > 0
                    ? Number(profile.doctorsCount)
                    : 1;
                await appendRegisteredClinic({
                    id: providerEntityId,
                    name: clinicName,
                    image: "/images/clinic-interior.jpg",
                    address,
                    specialties: specialties.length > 0 ? specialties : ["General Medicine"],
                    hours,
                    doctors: doctorsCount,
                    phone,
                });
            }
            else if (role === "laboratory") {
                providerEntityId = Date.now();
                const category = profile.labCategory === "imaging" ? "imaging" : "analysis";
                const nameEn = profile.organizationName?.trim() || `${fullName} Laboratory`;
                const nameAr = profile.nameAr?.trim() || nameEn;
                const address = profile.address?.trim() || "Address not provided";
                const phone = profile.phone?.trim() || "(000) 000-0000";
                const hours = profile.hours?.trim() || "Mon-Fri: 9:00 AM - 5:00 PM";
                const staff = Number.isInteger(profile.staffCount) && Number(profile.staffCount) > 0
                    ? Number(profile.staffCount)
                    : 5;
                const tokens = (profile.labServices ?? profile.services ?? "")
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean);
                let services = normalizeServicesArray(tokens);
                if (services.length === 0) {
                    services = category === "imaging"
                        ? ["mri", "ultrasound"]
                        : ["clinical_chemistry", "hematology"];
                }
                const labImage = profile.image?.trim() || "/images/laboratories/lab-amal-complex.png";
                await appendRegisteredLaboratory({
                    id: providerEntityId,
                    category,
                    nameEn,
                    nameAr,
                    image: labImage,
                    address,
                    services,
                    hours,
                    staff,
                    phone,
                });
            }
            else if (role === "hospital") {
                providerEntityId = Date.now();
                const hospitalName = profile.organizationName?.trim() || `${fullName} Hospital`;
                const address = profile.address?.trim() || "Address not provided";
                const phone = profile.phone?.trim() || "(000) 000-0000";
                const departments = (profile.departments ?? "")
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean);
                const doctorsCount = Number.isInteger(profile.doctorsCount) && Number(profile.doctorsCount) > 0
                    ? Number(profile.doctorsCount)
                    : 10;
                const beds = Number.isInteger(profile.beds) && Number(profile.beds) > 0
                    ? Number(profile.beds)
                    : 100;
                const emergency = Boolean(profile.emergency);
                const established = profile.established?.trim() || String(new Date().getFullYear());
                await appendRegisteredHospital({
                    id: providerEntityId,
                    name: hospitalName,
                    image: "/images/hospital-exterior.jpg",
                    address,
                    phone,
                    beds,
                    departments: departments.length > 0 ? departments : ["General Medicine"],
                    doctors: doctorsCount,
                    emergency,
                    established,
                });
            }
            const offlineResult = await addOfflineUser({
                fullName,
                email,
                passwordHash,
                role,
                providerEntityId,
            });
            if (!offlineResult.success) {
                return NextResponse.json({
                    message: "This email was just registered by another request. Sign in or use a different email.",
                }, { status: 409 });
            }
            userId = offlineResult.user.id;
            createdOffline = true;
        }
        const token = createSessionToken(userId, role, { fullName, email });
        const response = NextResponse.json({
            id: userId,
            fullName,
            email,
            role,
            offlineMode,
            createdOffline,
        });
        response.cookies.set(getSessionCookieName(), token, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });
        return response;
    }
    catch (error) {
        console.error("Registration failed:", error);
        return NextResponse.json({ message: "Registration failed." }, { status: 500 });
    }
}
