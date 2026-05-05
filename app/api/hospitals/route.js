import { NextResponse } from "next/server";
import { getHospitals } from "@/lib/healthcare-data";
export async function GET() {
    try {
        const hospitals = await getHospitals();
        return NextResponse.json(hospitals);
    }
    catch (error) {
        console.error("Failed to fetch hospitals:", error);
        return NextResponse.json({ message: "Failed to fetch hospitals" }, { status: 500 });
    }
}
