import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Shield, Building2, Percent, Heart } from "lucide-react";
import { cookies } from "next/headers";
import { InsuranceTabs } from "@/components/insurance/insurance-tabs";
import { getInsurancePlans } from "@/lib/healthcare-data";
import { insurancePlans as fallbackInsurancePlans } from "@/lib/data/insurance-plans";
export default async function InsurancePage() {
    const cookieStore = await cookies();
    const isArabic = cookieStore.get("medcare-language")?.value === "ar";
    const t = (en, ar) => (isArabic ? ar : en);
    let plans = fallbackInsurancePlans;
    try {
        const dbPlans = await getInsurancePlans();
        if (dbPlans.length > 0) {
            plans = dbPlans;
        }
    }
    catch (error) {
        console.error("Failed to load insurance plans from database:", error);
    }
    const uniqueProviders = new Set(plans.map((plan) => plan.provider)).size;
    const uniqueHospitals = new Set(plans.flatMap((plan) => plan.networkHospitals)).size;
    const averageCoverage = Math.round(plans.reduce((sum, plan) => sum + plan.coveragePercent, 0) / Math.max(1, plans.length));
    const stats = [
        { label: t("Insurance Providers", "شركات التأمين"), value: `${uniqueProviders}+`, icon: Shield },
        { label: t("Network Hospitals", "مستشفيات الشبكة"), value: `${uniqueHospitals}+`, icon: Building2 },
        { label: t("Avg. Coverage", "متوسط التغطية"), value: `${averageCoverage}%`, icon: Percent },
        { label: t("Plans Available", "الخطط المتاحة"), value: `${plans.length}`, icon: Heart },
    ];
    return (_jsxs("section", { className: "min-h-screen bg-background", children: [_jsx("div", { className: "border-b border-border bg-card", children: _jsxs("div", { className: "mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16", children: [_jsxs("div", { className: "max-w-2xl", children: [_jsx("p", { className: "mb-2 text-sm font-medium uppercase tracking-wider text-primary", children: t("Insurance Plans", "خطط التأمين") }), _jsx("h1", { className: "font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground sm:text-4xl", children: t("Find the Right Coverage for You", "اعثر على التغطية المناسبة لك") }), _jsx("p", { className: "mt-3 text-lg leading-relaxed text-muted-foreground", children: t("Browse and compare private and public insurance plans. Choose the coverage that best fits your healthcare needs and budget.", "تصفح وقارن بين خطط التأمين الخاصة والعامة، واختر التغطية الأنسب لاحتياجاتك الصحية وميزانيتك.") })] }), _jsx("div", { className: "mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4", children: stats.map((stat) => (_jsxs("div", { className: "flex items-center gap-3 rounded-lg border border-border bg-background/50 p-4", children: [_jsx("div", { className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10", children: _jsx(stat.icon, { className: "h-5 w-5 text-primary" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-xl font-bold text-foreground", children: stat.value }), _jsx("p", { className: "text-xs text-muted-foreground", children: stat.label })] })] }, stat.label))) })] }) }), _jsx("div", { className: "mx-auto max-w-7xl px-4 py-10 lg:px-8", children: _jsx(InsuranceTabs, { plans: plans }) })] }));
}
