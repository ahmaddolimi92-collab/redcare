import { NextResponse } from "next/server";
import { getInsuranceCompanies } from "@/lib/healthcare-data";
export async function GET() {
    try {
        const companies = await getInsuranceCompanies();
        return NextResponse.json(companies);
    }
    catch (error) {
        console.error("Failed to fetch insurance companies:", error);
        return NextResponse.json({ message: "Failed to fetch insurance companies" }, { status: 500 });
    }
}
