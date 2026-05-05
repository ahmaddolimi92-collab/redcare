import { NextResponse } from "next/server";
import { getInsurancePlans } from "@/lib/healthcare-data";
import { insurancePlans as fallbackInsurancePlans } from "@/lib/data/insurance-plans";
export async function GET() {
    try {
        const plans = await getInsurancePlans();
        return NextResponse.json(plans);
    }
    catch (error) {
        console.error("Failed to fetch insurance plans:", error);
        return NextResponse.json(fallbackInsurancePlans);
    }
}
