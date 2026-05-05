import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fallbackDoctors, fallbackClinics, fallbackHospitals } from "@/lib/fallback-data";
export async function GET() {
    try {
        const [doctorsRows] = await db.query("SELECT id, name FROM doctors ORDER BY name ASC");
        const [clinicsRows] = await db.query("SELECT id, name FROM clinics ORDER BY name ASC");
        const [hospitalsRows] = await db.query("SELECT id, name FROM hospitals ORDER BY name ASC");
        return NextResponse.json({
            doctors: doctorsRows,
            clinics: clinicsRows,
            hospitals: hospitalsRows,
        });
    }
    catch (error) {
        console.error("Failed to fetch register options:", error);
        return NextResponse.json({
            doctors: fallbackDoctors.map((item) => ({ id: item.id, name: item.name })),
            clinics: fallbackClinics.map((item) => ({ id: item.id, name: item.name })),
            hospitals: fallbackHospitals.map((item) => ({ id: item.id, name: item.name })),
        });
    }
}
