import { LaboratoriesPageHeader } from "@/components/laboratories/laboratories-page-header";
import { LaboratoriesList } from "@/components/laboratories/laboratories-list";
import { getLaboratories } from "@/lib/healthcare-data";
import { fallbackLaboratories } from "@/lib/fallback-data";

export const metadata = {
    title: "Laboratories - MedCare",
    description:
        "MedCare laboratories for clinical analyses and medical imaging, with convenient locations and modern diagnostics.",
};

export default async function LaboratoriesPage() {
    let laboratories = fallbackLaboratories;
    try {
        const data = await getLaboratories();
        if (data.length > 0) {
            laboratories = data;
        }
    }
    catch (error) {
        console.error("Failed to load laboratories page data:", error);
    }
    return (
        <div className="bg-background">
            <LaboratoriesPageHeader />
            <section className="py-10 lg:py-14">
                <div className="mx-auto max-w-7xl px-4 lg:px-8">
                    <LaboratoriesList laboratories={laboratories} />
                </div>
            </section>
        </div>
    );
}
