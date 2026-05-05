import { promises as fs } from "fs";
import path from "path";
const dataDir = path.join(process.cwd(), "data");
const storePath = path.join(dataDir, "user-registered-healthcare.json");
const empty = () => ({
    doctors: [],
    clinics: [],
    hospitals: [],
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
export async function appendRegisteredInsurancePlan(row) {
    const data = await readStore();
    data.insurancePlans.push(row);
    await writeStore(data);
}
export { mergeById };
