import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, Bed, Building2, MapPin, Phone, Stethoscope, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getHospitals } from "@/lib/healthcare-data";
import { fallbackHospitals } from "@/lib/fallback-data";
export const metadata = {
    title: "Hospital Details - MedCare",
    description: "Detailed information about MedCare hospitals and departments.",
};
export default async function HospitalDetailsPage({ params }) {
    const cookieStore = await cookies();
    const isArabic = cookieStore.get("medcare-language")?.value === "ar";
    const t = (en, ar) => (isArabic ? ar : en);
    const { id } = await params;
    const hospitalId = Number(id);
    let hospitals = fallbackHospitals;
    try {
        const data = await getHospitals();
        if (data.length > 0)
            hospitals = data;
    }
    catch {
        // Keep fallback data if database is unavailable.
    }
    const hospital = hospitals.find((h) => h.id === hospitalId);
    if (!hospital)
        notFound();
    return (_jsx("div", { className: "bg-background py-10 lg:py-14", children: _jsxs("div", { className: "mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8", children: [_jsx(Button, { asChild: true, variant: "ghost", className: "w-fit", children: _jsxs(Link, { href: "/hospitals", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), t("Back to Hospitals", "العودة إلى المستشفيات")] }) }), _jsxs("div", { className: "overflow-hidden rounded-2xl border border-border bg-card", children: [_jsxs("div", { className: "relative aspect-[16/7] w-full", children: [_jsx(Image, { src: hospital.image, alt: hospital.name, fill: true, className: "object-cover" }), hospital.emergency && (_jsx("span", { className: "absolute left-4 top-4 inline-flex items-center rounded-full bg-destructive/90 px-3 py-1 text-xs font-semibold text-card", children: t("24/7 Emergency", "طوارئ 24/7") }))] }), _jsxs("div", { className: "p-6 lg:p-8", children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground", children: hospital.name }), _jsxs("p", { className: "mt-1 text-sm text-muted-foreground", children: [t("Established", "تأسست"), " ", hospital.established] })] }), _jsx(Button, { asChild: true, variant: "outline", children: _jsxs(Link, { href: "/doctors", children: [_jsx(Stethoscope, { className: "h-4 w-4" }), t("Find Doctors", "ابحث عن أطباء")] }) })] }), _jsxs("div", { className: "mt-6 grid gap-4 text-sm text-muted-foreground sm:grid-cols-2 lg:grid-cols-4", children: [_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(MapPin, { className: "h-4 w-4 text-primary" }), hospital.address] }), _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Phone, { className: "h-4 w-4 text-primary" }), hospital.phone] }), _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Bed, { className: "h-4 w-4 text-primary" }), hospital.beds, " ", t("beds", "سرير")] }), _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Users, { className: "h-4 w-4 text-primary" }), hospital.doctors, " ", t("doctors", "طبيب")] })] }), _jsxs("div", { className: "mt-7", children: [_jsx("div", { className: "mb-4", children: _jsx(Button, { asChild: true, variant: "outline", children: _jsx(Link, { href: `/patient?targetType=hospital&targetId=${hospital.id}`, children: t("Book Now", "احجز الآن") }) }) }), _jsxs("p", { className: "mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-foreground", children: [_jsx(Building2, { className: "h-4 w-4 text-primary" }), t("Departments", "الأقسام")] }), _jsx("div", { className: "flex flex-wrap gap-2", children: hospital.departments.map((department) => (_jsx(Badge, { variant: "secondary", children: department }, department))) })] })] })] })] }) }));
}
