import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, Clock, MapPin, Star, BadgeCheck, Calendar, GraduationCap, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDoctors } from "@/lib/healthcare-data";
import { fallbackDoctors } from "@/lib/fallback-data";
export const metadata = {
    title: "Doctor Details - MedCare",
    description: "Detailed profile of our medical specialists at MedCare.",
};
export default async function DoctorDetailsPage({ params }) {
    const cookieStore = await cookies();
    const isArabic = cookieStore.get("medcare-language")?.value === "ar";
    const t = (en, ar) => (isArabic ? ar : en);
    const { id } = await params;
    const doctorId = Number(id);
    let doctors = fallbackDoctors;
    try {
        const data = await getDoctors();
        if (data.length > 0)
            doctors = data;
    }
    catch {
        // Keep fallback data if database is unavailable.
    }
    const doctor = doctors.find((d) => d.id === doctorId);
    if (!doctor)
        notFound();
    return (_jsx("div", { className: "bg-background py-10 lg:py-14", children: _jsxs("div", { className: "mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8", children: [_jsx(Button, { asChild: true, variant: "ghost", className: "w-fit", children: _jsxs(Link, { href: "/doctors", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), t("Back to Doctors", "العودة إلى الأطباء")] }) }), _jsx("div", { className: "overflow-hidden rounded-2xl border border-border bg-card", children: _jsxs("div", { className: "grid gap-0 md:grid-cols-[360px_1fr]", children: [_jsx("div", { className: "relative aspect-[4/3] md:aspect-auto", children: _jsx(Image, { src: doctor.image, alt: doctor.name, fill: true, className: "object-cover" }) }), _jsxs("div", { className: "p-6 lg:p-8", children: [_jsx(Badge, { variant: "secondary", className: "mb-3", children: doctor.specialty }), _jsx("h1", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground", children: doctor.name }), _jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground", children: [_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(MapPin, { className: "h-4 w-4" }), doctor.hospital] }), _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Clock, { className: "h-4 w-4" }), doctor.experience, " ", t("experience", "خبرة")] }), doctor.age ? (_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Calendar, { className: "h-4 w-4" }), doctor.age, " ", t("years old", "سنة")] })) : null, _jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Star, { className: "h-4 w-4 fill-primary text-primary" }), doctor.rating, " (", doctor.reviews, " ", t("reviews", "تقييمات"), ")"] })] }), _jsxs("div", { className: "mt-5 flex flex-wrap items-center gap-3", children: [_jsx(Badge, { variant: doctor.available ? "secondary" : "outline", children: doctor.available ? t("Available for appointments", "متاح للحجوزات") : t("Currently unavailable", "غير متاح حاليًا") }), _jsxs("span", { className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground", children: [_jsx(BadgeCheck, { className: "h-4 w-4 text-primary" }), t("Board-certified specialist", "اختصاصي معتمد")] })] }), _jsxs("div", { className: "mt-7 grid gap-6 md:grid-cols-2", children: [_jsxs("div", { children: [_jsxs("h2", { className: "mb-2 inline-flex items-center gap-1.5 text-base font-semibold text-foreground", children: [_jsx(Award, { className: "h-4 w-4 text-primary" }), t("Professional Summary", "نبذة مهنية")] }), _jsx("p", { className: "text-sm leading-relaxed text-muted-foreground", children: doctor.bio ?? t("Specialist physician with strong clinical expertise and patient-centered care approach.", "طبيب مختص بخبرة سريرية قوية ونهج علاجي يركز على المريض.") })] }), _jsxs("div", { children: [_jsxs("h2", { className: "mb-2 inline-flex items-center gap-1.5 text-base font-semibold text-foreground", children: [_jsx(GraduationCap, { className: "h-4 w-4 text-primary" }), t("Education", "التعليم")] }), _jsx("div", { className: "flex flex-wrap gap-2", children: (doctor.education ?? [t("Medical School Graduate", "خريج كلية الطب"), t("Specialized Residency", "إقامة تخصصية")]).map((item) => (_jsx(Badge, { variant: "outline", children: item }, item))) })] })] }), _jsxs("div", { className: "mt-6", children: [_jsx("div", { className: "mb-4", children: _jsx(Button, { asChild: true, variant: "outline", children: _jsx(Link, { href: `/patient?targetType=doctor&targetId=${doctor.id}`, children: t("Book Now", "احجز الآن") }) }) }), _jsx("h2", { className: "mb-2 text-base font-semibold text-foreground", children: t("Certifications", "الشهادات") }), _jsx("div", { className: "flex flex-wrap gap-2", children: (doctor.certifications ?? [t("Board Certified", "معتمد من المجلس الطبي")]).map((certification) => (_jsx(Badge, { variant: "secondary", children: certification }, certification))) })] })] })] }) })] }) }));
}
