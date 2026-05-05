"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Heart, Brain, Bone, Baby, Eye, Activity } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
const services = [
    {
        icon: Heart,
        titleKey: "home.services.cardiology.title",
        descriptionKey: "home.services.cardiology.desc",
    },
    {
        icon: Brain,
        titleKey: "home.services.neurology.title",
        descriptionKey: "home.services.neurology.desc",
    },
    {
        icon: Bone,
        titleKey: "home.services.orthopedics.title",
        descriptionKey: "home.services.orthopedics.desc",
    },
    {
        icon: Baby,
        titleKey: "home.services.pediatrics.title",
        descriptionKey: "home.services.pediatrics.desc",
    },
    {
        icon: Eye,
        titleKey: "home.services.ophthalmology.title",
        descriptionKey: "home.services.ophthalmology.desc",
    },
    {
        icon: Activity,
        titleKey: "home.services.general.title",
        descriptionKey: "home.services.general.desc",
    },
];
export function ServicesSection() {
    const { t } = useLanguage();
    return (_jsx("section", { className: "bg-background py-16 lg:py-24", children: _jsxs("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: [_jsxs("div", { className: "mx-auto mb-12 max-w-2xl text-center lg:mb-16", children: [_jsx("span", { className: "mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-primary", children: t("home.services.badge") }), _jsx("h2", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground text-balance md:text-4xl", children: t("home.services.title") }), _jsx("p", { className: "mt-4 text-base leading-relaxed text-muted-foreground", children: t("home.services.description") })] }), _jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: services.map((service) => (_jsxs("div", { className: "group flex flex-col rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-md", children: [_jsx("div", { className: "mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground", children: _jsx(service.icon, { className: "h-6 w-6" }) }), _jsx("h3", { className: "font-[family-name:var(--font-heading)] text-lg font-semibold text-foreground", children: t(service.titleKey) }), _jsx("p", { className: "mt-2 flex-1 text-sm leading-relaxed text-muted-foreground", children: t(service.descriptionKey) })] }, service.titleKey))) })] }) }));
}
