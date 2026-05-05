"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Star, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
function formatTimeRange(startTime, endTime) {
    return `${startTime.slice(0, 5)} - ${endTime.slice(0, 5)}`;
}
export function DoctorCard({ doctor, availability = [], }) {
    const { t } = useLanguage();
    const dayNames = [
        t("day.short.sun"),
        t("day.short.mon"),
        t("day.short.tue"),
        t("day.short.wed"),
        t("day.short.thu"),
        t("day.short.fri"),
        t("day.short.sat"),
    ];
    return (_jsxs("div", { className: "group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-primary/30 hover:shadow-md", children: [_jsxs("div", { className: "relative aspect-[4/3] overflow-hidden", children: [_jsx(Image, { src: doctor.image, alt: `Dr. ${doctor.name}`, fill: true, className: "object-cover transition-transform duration-300 group-hover:scale-105", sizes: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" }), doctor.available && (_jsxs("span", { className: "absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium text-primary backdrop-blur-sm", children: [_jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-primary" }), t("doctors.card.available")] }))] }), _jsxs("div", { className: "flex flex-1 flex-col p-5", children: [_jsx(Badge, { variant: "secondary", className: "mb-2 w-fit text-xs", children: doctor.specialty }), _jsx(Link, { href: `/doctors/${doctor.id}`, className: "transition-colors hover:text-primary", children: _jsx("h3", { className: "font-[family-name:var(--font-heading)] text-lg font-semibold text-foreground", children: doctor.name }) }), _jsxs("div", { className: "mt-2 flex flex-col gap-1.5 text-sm text-muted-foreground", children: [_jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(MapPin, { className: "h-3.5 w-3.5 shrink-0" }), doctor.hospital] }), _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(Clock, { className: "h-3.5 w-3.5 shrink-0" }), doctor.experience, " ", t("doctors.card.experience")] })] }), _jsxs("div", { className: "mt-3 flex items-center gap-1.5", children: [_jsx(Star, { className: "h-4 w-4 fill-primary text-primary" }), _jsx("span", { className: "text-sm font-medium text-foreground", children: doctor.rating }), _jsxs("span", { className: "text-xs text-muted-foreground", children: ["(", doctor.reviews, " ", t("doctors.card.reviews"), ")"] })] }), _jsxs("div", { className: "mt-4 rounded-lg border border-border bg-background/50 p-3", children: [_jsx("p", { className: "mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: t("doctors.card.available_times") }), availability.length === 0 ? (_jsx("p", { className: "text-xs text-muted-foreground", children: t("doctors.card.no_schedule") })) : (_jsx("div", { className: "space-y-1", children: availability.filter((slot) => slot.isActive).slice(0, 3).map((slot, index) => (_jsxs("div", { className: "flex items-center justify-between text-xs", children: [_jsx("span", { className: "font-medium text-foreground", children: dayNames[slot.dayOfWeek] }), _jsx("span", { className: "text-muted-foreground", children: formatTimeRange(slot.startTime, slot.endTime) })] }, `${slot.dayOfWeek}-${slot.startTime}-${index}`))) }))] }), _jsxs("div", { className: "mt-4 grid grid-cols-2 gap-2", children: [_jsx(Button, { asChild: true, size: "sm", variant: "outline", children: _jsx(Link, { href: `/doctors/${doctor.id}`, children: t("doctors.card.view_details") }) }), _jsx(Button, { asChild: true, size: "sm", children: _jsx(Link, { href: `/patient?targetType=doctor&targetId=${doctor.id}`, children: t("doctors.card.book_now") }) })] })] })] }));
}
