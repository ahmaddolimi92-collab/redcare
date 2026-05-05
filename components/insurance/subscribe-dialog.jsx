"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-context";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/components/language-provider";
import { Shield, CheckCircle2, ArrowRight, PartyPopper } from "lucide-react";
export function SubscribeDialog({ plan, open, onOpenChange }) {
    const { t } = useLanguage();
    const { user, isAuthenticated, subscribeToPlan } = useAuth();
    const [step, setStep] = useState("form");
    const [startDate, setStartDate] = useState("");
    const [agreed, setAgreed] = useState(false);
    const [loading, setLoading] = useState(false);
    if (!plan)
        return null;
    const handleClose = (isOpen) => {
        if (!isOpen) {
            setStep("form");
            setStartDate("");
            setAgreed(false);
            setLoading(false);
        }
        onOpenChange(isOpen);
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await new Promise((r) => setTimeout(r, 800));
        subscribeToPlan(plan.id);
        setStep("success");
        setLoading(false);
    };
    return (_jsx(Dialog, { open: open, onOpenChange: handleClose, children: _jsx(DialogContent, { className: "sm:max-w-md", children: step === "form" ? (_jsxs(_Fragment, { children: [_jsx(DialogHeader, { children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10", children: _jsx(Shield, { className: "h-5 w-5 text-primary" }) }), _jsxs("div", { children: [_jsx(DialogTitle, { className: "font-[family-name:var(--font-heading)]", children: t("insurance.subscribe.title") }), _jsxs(DialogDescription, { children: [plan.planName, " by ", plan.provider] })] })] }) }), !isAuthenticated ? (_jsxs("div", { className: "flex flex-col items-center gap-4 py-6 text-center", children: [_jsx("p", { className: "text-sm text-muted-foreground", children: t("insurance.subscribe.need_auth") }), _jsx(Button, { asChild: true, children: _jsx("a", { href: "/login", children: t("insurance.subscribe.sign_in") }) })] })) : (_jsxs("form", { onSubmit: handleSubmit, className: "flex flex-col gap-4 pt-2", children: [_jsxs("div", { className: "rounded-lg bg-secondary/50 p-4", children: [_jsxs("div", { className: "flex items-center justify-between text-sm", children: [_jsx("span", { className: "text-muted-foreground", children: t("insurance.detail.monthly_premium") }), _jsxs("span", { className: "font-bold text-foreground", children: ["$", plan.monthlyPremium, "/mo"] })] }), _jsxs("div", { className: "mt-1 flex items-center justify-between text-sm", children: [_jsx("span", { className: "text-muted-foreground", children: t("insurance.subscribe.coverage") }), _jsxs("span", { className: "font-bold text-foreground", children: [plan.coveragePercent, "%"] })] }), _jsxs("div", { className: "mt-1 flex items-center justify-between text-sm", children: [_jsx("span", { className: "text-muted-foreground", children: t("insurance.plan.deductible") }), _jsxs("span", { className: "font-bold text-foreground", children: ["$", plan.deductible.toLocaleString()] })] })] }), _jsx(Separator, {}), _jsxs("div", { className: "flex flex-col gap-3", children: [_jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx(Label, { htmlFor: "sub-name", className: "text-foreground", children: t("insurance.subscribe.full_name") }), _jsx(Input, { id: "sub-name", value: user?.name || "", readOnly: true, className: "bg-secondary/30" })] }), _jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx(Label, { htmlFor: "sub-email", className: "text-foreground", children: t("insurance.subscribe.email") }), _jsx(Input, { id: "sub-email", value: user?.email || "", readOnly: true, className: "bg-secondary/30" })] }), _jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx(Label, { htmlFor: "sub-start", className: "text-foreground", children: t("insurance.subscribe.start_date") }), _jsx(Input, { id: "sub-start", type: "date", value: startDate, onChange: (e) => setStartDate(e.target.value), required: true, min: new Date().toISOString().split("T")[0] })] })] }), _jsxs("label", { className: "flex items-start gap-2.5 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: agreed, onChange: (e) => setAgreed(e.target.checked), className: "mt-0.5 h-4 w-4 rounded border-border accent-primary", required: true }), _jsx("span", { className: "text-xs leading-relaxed text-muted-foreground", children: t("insurance.subscribe.agree") })] }), _jsxs(Button, { type: "submit", className: "w-full gap-2", disabled: loading || !agreed, children: [loading ? (_jsx("span", { className: "h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" })) : (_jsx(ArrowRight, { className: "h-4 w-4" })), loading ? t("insurance.subscribe.processing") : t("insurance.subscribe.confirm")] })] }))] })) : (
            /* Success State */
            _jsxs("div", { className: "flex flex-col items-center gap-4 py-8 text-center", children: [_jsx("div", { className: "flex h-16 w-16 items-center justify-center rounded-full bg-primary/10", children: _jsx(PartyPopper, { className: "h-8 w-8 text-primary" }) }), _jsxs("div", { children: [_jsx("h3", { className: "font-[family-name:var(--font-heading)] text-xl font-bold text-foreground", children: t("insurance.subscribe.success_title") }), _jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: t("insurance.subscribe.success_desc")
                                    .replace("{planName}", plan.planName)
                                    .replace("{provider}", plan.provider) })] }), _jsx("div", { className: "flex flex-col gap-1.5", children: plan.benefits.slice(0, 3).map((b) => (_jsxs("span", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [_jsx(CheckCircle2, { className: "h-3.5 w-3.5 text-primary" }), b] }, b))) }), _jsx(Button, { onClick: () => handleClose(false), className: "mt-2", children: t("insurance.subscribe.done") })] })) }) }));
}
