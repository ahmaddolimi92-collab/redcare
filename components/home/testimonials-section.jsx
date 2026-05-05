"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Star } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
const testimonials = [
    {
        name: "Sarah Mitchell",
        roleKey: "home.testimonials.role.patient",
        contentKey: "home.testimonials.sarah.content",
        rating: 5,
    },
    {
        name: "James Rodriguez",
        roleKey: "home.testimonials.role.patient",
        contentKey: "home.testimonials.james.content",
        rating: 5,
    },
    {
        name: "Emily Chen",
        roleKey: "home.testimonials.role.patient",
        contentKey: "home.testimonials.emily.content",
        rating: 5,
    },
];
export function TestimonialsSection() {
    const { t } = useLanguage();
    return (_jsx("section", { className: "bg-background py-16 lg:py-24", children: _jsxs("div", { className: "mx-auto max-w-7xl px-4 lg:px-8", children: [_jsxs("div", { className: "mx-auto mb-12 max-w-2xl text-center lg:mb-16", children: [_jsx("span", { className: "mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-primary", children: t("home.testimonials.badge") }), _jsx("h2", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground text-balance md:text-4xl", children: t("home.testimonials.title") }), _jsx("p", { className: "mt-4 text-base leading-relaxed text-muted-foreground", children: t("home.testimonials.description") })] }), _jsx("div", { className: "grid gap-6 md:grid-cols-3", children: testimonials.map((item) => (_jsxs("div", { className: "flex flex-col rounded-xl border border-border bg-card p-6", children: [_jsx("div", { className: "mb-4 flex gap-0.5", children: Array.from({ length: item.rating }).map((_, i) => (_jsx(Star, { className: "h-4 w-4 fill-primary text-primary" }, i))) }), _jsx("p", { className: "flex-1 text-sm leading-relaxed text-muted-foreground", children: `"${t(item.contentKey)}"` }), _jsxs("div", { className: "mt-6 flex items-center gap-3 border-t border-border pt-4", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-[family-name:var(--font-heading)] text-sm font-bold text-primary", children: item.name
                                            .split(" ")
                                            .map((w) => w[0])
                                            .join("") }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-foreground", children: item.name }), _jsx("p", { className: "text-xs text-muted-foreground", children: t(item.roleKey) })] })] })] }, item.name))) })] }) }));
}
