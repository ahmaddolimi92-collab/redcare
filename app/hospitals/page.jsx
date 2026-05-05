import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cookies } from "next/headers";
import { HospitalsList } from "@/components/hospitals/hospitals-list";
import { getHospitals } from "@/lib/healthcare-data";
import { fallbackHospitals } from "@/lib/fallback-data";
export const metadata = {
    title: "Our Hospitals - MedCare",
    description: "Explore MedCare's network of modern hospitals with state-of-the-art facilities and comprehensive medical departments.",
};
export default async function HospitalsPage() {
    const cookieStore = await cookies();
    const isArabic = cookieStore.get("medcare-language")?.value === "ar";
    const t = (en, ar) => (isArabic ? ar : en);
    let hospitals = fallbackHospitals;
    try {
        const data = await getHospitals();
        if (data.length > 0) {
            hospitals = data;
        }
    }
    catch (error) {
        console.error("Failed to load hospitals page data:", error);
    }
    return (_jsxs("div", { className: "bg-background", children: [_jsx("section", { className: "border-b border-border bg-card py-12 lg:py-16", children: _jsxs("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: [_jsx("span", { className: "mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-primary", children: t("Our Network", "شبكتنا") }), _jsx("h1", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl", children: t("Our Hospitals", "مستشفياتنا") }), _jsx("p", { className: "mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg", children: t("Discover our network of world-class hospitals equipped with cutting-edge technology, specialized departments, and round-the-clock emergency care.", "اكتشف شبكة مستشفياتنا المجهزة بأحدث التقنيات والأقسام التخصصية ورعاية طوارئ على مدار الساعة.") })] }) }), _jsx("section", { className: "py-10 lg:py-14", children: _jsx("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: _jsx(HospitalsList, { hospitals: hospitals }) }) })] }));
}
