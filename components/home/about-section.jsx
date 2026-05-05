"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
const highlights = ["home.about.highlight.1", "home.about.highlight.2", "home.about.highlight.3", "home.about.highlight.4", "home.about.highlight.5", "home.about.highlight.6"];
export function AboutSection() {
    const { t } = useLanguage();
    return (_jsx("section", { className: "bg-card py-16 lg:py-24", children: _jsxs("div", { className: "mx-auto flex max-w-7xl flex-col items-center gap-12 px-4 lg:flex-row lg:gap-20 lg:px-8", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx("div", { className: "relative aspect-[4/3] w-full overflow-hidden rounded-2xl", children: _jsx(Image, { src: "/images/medical-team.jpg", alt: "Medical team of professionals collaborating", fill: true, className: "object-cover", sizes: "(max-width: 768px) 100vw, 50vw" }) }), _jsx("div", { className: "absolute -bottom-3 -right-3 -z-10 h-full w-full rounded-2xl bg-primary/10" })] }), _jsxs("div", { className: "flex flex-1 flex-col", children: [_jsx("span", { className: "mb-3 text-sm font-semibold uppercase tracking-wider text-primary", children: t("home.about.badge") }), _jsx("h2", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground text-balance md:text-4xl", children: t("home.about.title") }), _jsx("p", { className: "mt-4 text-base leading-relaxed text-muted-foreground", children: t("home.about.description") }), _jsx("ul", { className: "mt-8 grid gap-3 sm:grid-cols-2", children: highlights.map((item) => (_jsxs("li", { className: "flex items-start gap-2.5", children: [_jsx(CheckCircle2, { className: "mt-0.5 h-4.5 w-4.5 shrink-0 text-primary" }), _jsx("span", { className: "text-sm text-foreground", children: t(item) })] }, item))) })] })] }) }));
}
