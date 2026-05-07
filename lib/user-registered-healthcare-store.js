import { promises as fs } from "fs";
import path from "path";
const dataDir = path.join(process.cwd(), "data");
const storePath = path.join(dataDir, "user-registered-healthcare.json");
const empty = () => ({
    doctors: [],
    clinics: [],
    hospitals: [],
    laboratories: [],
    insurancePlans: [],
});
async function readStore() {
    await fs.mkdir(dataDir, { recursive: true });
    try {
        const raw = await fs.readFile(storePath, "utf8");
        const parsed = JSON.parse(raw);
        return {
            doctors: Array.isArray(parsed.doctors) ? parsed.doctors : [],
            clinics: Array.isArray(parsed.clinics) ? parsed.clinics : [],
            hospitals: Array.isArray(parsed.hospitals) ? parsed.hospitals : [],
            laboratories: Array.isArray(parsed.laboratories) ? parsed.laboratories : [],
            insurancePlans: Array.isArray(parsed.insurancePlans) ? parsed.insurancePlans : [],
        };
    }
    catch {
        return empty();
    }
}
async function writeStore(data) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(storePath, JSON.stringify(data, null, 2), "utf8");
}
function mergeById(base, extras) {
    const map = new Map();
    for (const row of base) {
        map.set(Number(row.id), row);
    }
    for (const row of extras) {
        const id = Number(row.id);
        if (!map.has(id))
            map.set(id, row);
    }
    return Array.from(map.values()).sort((a, b) => Number(a.id) - Number(b.id));
}
export async function getRegisteredDoctors() {
    return (await readStore()).doctors;
}
export async function getRegisteredClinics() {
    return (await readStore()).clinics;
}
export async function getRegisteredHospitals() {
    return (await readStore()).hospitals;
}
export async function getRegisteredLaboratories() {
    return (await readStore()).laboratories;
}
export async function getRegisteredInsurancePlans() {
    return (await readStore()).insurancePlans;
}
export async function appendRegisteredDoctor(row) {
    const data = await readStore();
    data.doctors.push(row);
    await writeStore(data);
}
export async function patchRegisteredDoctorById(id, patch) {
    const data = await readStore();
    const idx = data.doctors.findIndex((d) => Number(d.id) === Number(id));
    if (idx === -1)
        return false;
    if (patch.name != null)
        data.doctors[idx].name = String(patch.name).trim();
    if (patch.image != null)
        data.doctors[idx].image = String(patch.image).trim();
    await writeStore(data);
    return true;
}
export async function appendRegisteredClinic(row) {
    const data = await readStore();
    data.clinics.push(row);
    await writeStore(data);
}
export async function appendRegisteredHospital(row) {
    const data = await readStore();
    data.hospitals.push(row);
    await writeStore(data);
}
export async function appendRegisteredLaboratory(row) {
    const data = await readStore();
    data.laboratories.push(row);
    await writeStore(data);
}
export async function patchRegisteredLaboratoryById(id, patch) {
    const data = await readStore();
    const idx = data.laboratories.findIndex((l) => Number(l.id) === Number(id));
    if (idx === -1) return false;
    const row = data.laboratories[idx];
    if (patch.nameEn != null) row.nameEn = String(patch.nameEn).trim();
    if (patch.nameAr != null) row.nameAr = String(patch.nameAr).trim();
    if (patch.image != null) row.image = String(patch.image).trim();
    if (patch.address != null) row.address = String(patch.address).trim();
    if (patch.phone != null) row.phone = String(patch.phone).trim();
    if (patch.hours != null) row.hours = String(patch.hours).trim();
    if (patch.staff != null) row.staff = Math.max(0, Number(patch.staff) || 0);
    if (patch.category != null && (patch.category === "analysis" || patch.category === "imaging"))
        row.category = patch.category;
    if (patch.services != null && Array.isArray(patch.services)) row.services = patch.services;
    await writeStore(data);
    return true;
}
export async function appendRegisteredInsurancePlan(row) {
    const data = await readStore();
    data.insurancePlans.push(row);
    await writeStore(data);
}
export { mergeById };
