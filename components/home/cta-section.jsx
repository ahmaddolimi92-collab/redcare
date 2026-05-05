"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
export function CTASection() {
    const { t } = useLanguage();
    return (_jsx("section", { className: "bg-primary py-16 lg:py-20", children: _jsxs("div", { className: "mx-auto max-w-7xl px-4 text-center lg:px-8", children: [_jsx("h2", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-primary-foreground text-balance md:text-4xl", children: t("home.cta.title") }), _jsx("p", { className: "mx-auto mt-4 max-w-xl text-base leading-relaxed text-primary-foreground/80", children: t("home.cta.description") }), _jsxs("div", { className: "mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row", children: [_jsx(Button, { size: "lg", variant: "secondary", asChild: true, children: _jsxs(Link, { href: "/doctors", children: [t("home.cta.book"), _jsx(ArrowRight, { className: "ml-2 h-4 w-4" })] }) }), _jsx(Button, { size: "lg", variant: "outline", className: "border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground", asChild: true, children: _jsxs("a", { href: "tel:+1800123456", children: [_jsx(Phone, { className: "mr-2 h-4 w-4" }), t("home.cta.call")] }) })] })] }) }));
}
