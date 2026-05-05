import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cookies } from "next/headers";
import { DoctorsList } from "@/components/doctors/doctors-list";
import { getDoctors } from "@/lib/healthcare-data";
import { fallbackDoctors } from "@/lib/fallback-data";
export const metadata = {
    title: "Our Doctors - MedCare",
    description: "Find and book appointments with our expert doctors across all medical specialties.",
};
export default async function DoctorsPage() {
    const cookieStore = await cookies();
    const isArabic = cookieStore.get("medcare-language")?.value === "ar";
    const t = (en, ar) => (isArabic ? ar : en);
    let doctors = fallbackDoctors;
    try {
        const data = await getDoctors();
        if (data.length > 0) {
            doctors = data;
        }
    }
    catch (error) {
        console.error("Failed to load doctors page data:", error);
    }
    return (_jsxs("div", { className: "bg-background", children: [_jsx("section", { className: "border-b border-border bg-card py-12 lg:py-16", children: _jsxs("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: [_jsx("span", { className: "mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-primary", children: t("Our Medical Team", "فريقنا الطبي") }), _jsx("h1", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl", children: t("Meet Our Doctors", "تعرّف على أطبائنا") }), _jsx("p", { className: "mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg", children: t("Our team of board-certified physicians brings decades of experience across every major medical specialty. Find the right doctor for your needs.", "يضم فريقنا أطباء معتمدين بخبرة طويلة في مختلف التخصصات الطبية. اختر الطبيب المناسب لاحتياجك.") })] }) }), _jsx("section", { className: "py-10 lg:py-14", children: _jsx("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: _jsx(DoctorsList, { doctors: doctors }) }) })] }));
}
