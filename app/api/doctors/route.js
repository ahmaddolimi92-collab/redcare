import { NextResponse } from "next/server";
import { getDoctors } from "@/lib/healthcare-data";
export async function GET() {
    try {
        const doctors = await getDoctors();
        return NextResponse.json(doctors);
    }
    catch (error) {
        console.error("Failed to fetch doctors:", error);
        return NextResponse.json({ message: "Failed to fetch doctors" }, { status: 500 });
    }
}
