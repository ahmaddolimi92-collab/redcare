import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, Clock, MapPin, Phone, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getClinics } from "@/lib/healthcare-data";
import { fallbackClinics } from "@/lib/fallback-data";
export const metadata = {
    title: "Clinic Details - MedCare",
    description: "Detailed information about MedCare outpatient clinics.",
};
export default async function ClinicDetailsPage({ params }) {
    const cookieStore = await cookies();
    const isArabic = cookieStore.get("medcare-language")?.value === "ar";
    const t = (en, ar) => (isArabic ? ar : en);
    const { id } = await params;
    const clinicId = Number(id);
    let clinics = fallbackClinics;
    try {
        const data = await getClinics();
        if (data.length > 0)
            clinics = data;
    }
    catch {
        // Keep fallback data if database is unavailable.
    }
    const clinic = clinics.find((c) => c.id === clinicId);
    if (!clinic)
        notFound();
    return (_jsx("div", { className: "bg-background py-10 lg:py-14", children: _jsxs("div", { className: "mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8", children: [_jsx(Button, { asChild: true, variant: "ghost", className: "w-fit", children: _jsxs(Link, { href: "/clinics", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), t("Back to Clinics", "العودة إلى العيادات")] }) }), _jsx("div", { className: "overflow-hidden rounded-2xl border border-border bg-card", children: _jsxs("div", { className: "grid gap-0 md:grid-cols-[360px_1fr]", children: [_jsx("div", { className: "relative aspect-[16/10] md:aspect-auto", children: _jsx(Image, { src: clinic.image, alt: clinic.name, fill: true, className: "object-cover" }) }), _jsxs("div", { className: "p-6 lg:p-8", children: [_jsx("h1", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground", children: clinic.name }), _jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground", children: [_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(MapPin, { className: "h-4 w-4" }), clinic.address] }), _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Clock, { className: "h-4 w-4" }), clinic.hours] }), _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Users, { className: "h-4 w-4" }), clinic.doctors, " ", t("doctors on staff", "طبيب ضمن الطاقم")] })] }), _jsx("div", { className: "mt-5 flex flex-wrap gap-2", children: clinic.specialties.map((specialty) => (_jsx(Badge, { variant: "secondary", children: specialty }, specialty))) }), _jsx("div", { className: "mt-6", children: _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(Button, { asChild: true, variant: "outline", children: _jsx(Link, { href: `/patient?targetType=clinic&targetId=${clinic.id}`, children: t("Book Now", "احجز الآن") }) }), _jsx(Button, { asChild: true, children: _jsxs("a", { href: `tel:${clinic.phone}`, children: [_jsx(Phone, { className: "h-4 w-4" }), clinic.phone] }) })] }) })] })] }) })] }) }));
}
