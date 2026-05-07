import { NextResponse } from "next/server";
import { getLaboratories } from "@/lib/healthcare-data";

export async function GET() {
    try {
        const laboratories = await getLaboratories();
        return NextResponse.json(laboratories);
    }
    catch (error) {
        console.error("Failed to fetch laboratories:", error);
        return NextResponse.json({ message: "Failed to fetch laboratories" }, { status: 500 });
    }
}
