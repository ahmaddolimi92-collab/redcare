import { NextResponse } from "next/server";
import { getClinics } from "@/lib/healthcare-data";
export async function GET() {
    try {
        const clinics = await getClinics();
        return NextResponse.json(clinics);
    }
    catch (error) {
        console.error("Failed to fetch clinics:", error);
        return NextResponse.json({ message: "Failed to fetch clinics" }, { status: 500 });
    }
}
