import { notFound } from "next/navigation";
import { LaboratoryDetailView } from "@/components/laboratories/laboratory-detail-view";
import { getLaboratories } from "@/lib/healthcare-data";
import { fallbackLaboratories } from "@/lib/fallback-data";

export const metadata = {
    title: "Laboratory Details - MedCare",
    description: "Detailed information about MedCare laboratories.",
};

export default async function LaboratoryDetailsPage({ params }) {
    const { id } = await params;
    const labId = Number(id);
    let laboratories = fallbackLaboratories;
    try {
        const data = await getLaboratories();
        if (data.length > 0) laboratories = data;
    }
    catch {
        // Keep fallback data if database is unavailable.
    }
    const laboratory = laboratories.find((l) => l.id === labId);
    if (!laboratory) notFound();

    return <LaboratoryDetailView laboratory={laboratory} />;
}
