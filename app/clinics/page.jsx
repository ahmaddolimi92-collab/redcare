import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cookies } from "next/headers";
import { ClinicsList } from "@/components/clinics/clinics-list";
import { getClinics } from "@/lib/healthcare-data";
import { fallbackClinics } from "@/lib/fallback-data";
export const metadata = {
    title: "Outpatient Clinics - MedCare",
    description: "Find MedCare outpatient clinics near you with specialized healthcare services and convenient locations.",
};
export default async function ClinicsPage() {
    const cookieStore = await cookies();
    const isArabic = cookieStore.get("medcare-language")?.value === "ar";
    const t = (en, ar) => (isArabic ? ar : en);
    let clinics = fallbackClinics;
    try {
        const data = await getClinics();
        if (data.length > 0) {
            clinics = data;
        }
    }
    catch (error) {
        console.error("Failed to load clinics page data:", error);
    }
    return (_jsxs("div", { className: "bg-background", children: [_jsx("section", { className: "border-b border-border bg-card py-12 lg:py-16", children: _jsxs("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: [_jsx("span", { className: "mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-primary", children: t("Our Facilities", "مرافقنا") }), _jsx("h1", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl", children: t("Outpatient Clinics", "العيادات الخارجية") }), _jsx("p", { className: "mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg", children: t("Visit one of our conveniently located outpatient clinics for specialized consultations, diagnostics, and treatments without the need for overnight stays.", "زر إحدى عياداتنا الخارجية القريبة منك للحصول على الاستشارات والفحوصات والعلاجات دون الحاجة إلى مبيت.") })] }) }), _jsx("section", { className: "py-10 lg:py-14", children: _jsx("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: _jsx(ClinicsList, { clinics: clinics }) }) })] }));
}
