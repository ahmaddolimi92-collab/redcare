"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/components/language-provider";
import { InsurancePlanCard } from "./insurance-plan-card";
import { PlanDetailDialog } from "./plan-detail-dialog";
import { SubscribeDialog } from "./subscribe-dialog";
export function InsuranceTabs({ plans }) {
    const { t } = useLanguage();
    const [search, setSearch] = useState("");
    const [detailPlan, setDetailPlan] = useState(null);
    const [subscribePlan, setSubscribePlan] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [subscribeOpen, setSubscribeOpen] = useState(false);
    const privatePlans = useMemo(() => plans
        .filter((p) => p.type === "Private")
        .filter((p) => p.planName.toLowerCase().includes(search.toLowerCase()) ||
        p.provider.toLowerCase().includes(search.toLowerCase())), [plans, search]);
    const publicPlans = useMemo(() => plans
        .filter((p) => p.type === "Public")
        .filter((p) => p.planName.toLowerCase().includes(search.toLowerCase()) ||
        p.provider.toLowerCase().includes(search.toLowerCase())), [plans, search]);
    const handleViewDetails = (plan) => {
        setDetailPlan(plan);
        setDetailOpen(true);
    };
    const handleSubscribe = (plan) => {
        setDetailOpen(false);
        setSubscribePlan(plan);
        setSubscribeOpen(true);
    };
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: "relative mb-6", children: [_jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), _jsx(Input, { placeholder: t("insurance.search.placeholder"), value: search, onChange: (e) => setSearch(e.target.value), className: "pl-10" })] }), _jsxs(Tabs, { defaultValue: "private", className: "w-full", children: [_jsxs(TabsList, { className: "mb-6 w-full sm:w-auto", children: [_jsxs(TabsTrigger, { value: "private", className: "flex-1 sm:flex-initial gap-1.5", children: [t("insurance.tab.private"), _jsx("span", { className: "ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary", children: privatePlans.length })] }), _jsxs(TabsTrigger, { value: "public", className: "flex-1 sm:flex-initial gap-1.5", children: [t("insurance.tab.public"), _jsx("span", { className: "ml-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700", children: publicPlans.length })] })] }), _jsx(TabsContent, { value: "private", children: privatePlans.length === 0 ? (_jsx("div", { className: "py-12 text-center text-muted-foreground", children: t("insurance.no_private") })) : (_jsx("div", { className: "grid gap-6 md:grid-cols-2", children: privatePlans.map((plan) => (_jsx(InsurancePlanCard, { plan: plan, onViewDetails: handleViewDetails, onSubscribe: handleSubscribe }, plan.id))) })) }), _jsx(TabsContent, { value: "public", children: publicPlans.length === 0 ? (_jsx("div", { className: "py-12 text-center text-muted-foreground", children: t("insurance.no_public") })) : (_jsx("div", { className: "grid gap-6 md:grid-cols-2", children: publicPlans.map((plan) => (_jsx(InsurancePlanCard, { plan: plan, onViewDetails: handleViewDetails, onSubscribe: handleSubscribe }, plan.id))) })) })] }), _jsx(PlanDetailDialog, { plan: detailPlan, open: detailOpen, onOpenChange: setDetailOpen, onSubscribe: handleSubscribe }), _jsx(SubscribeDialog, { plan: subscribePlan, open: subscribeOpen, onOpenChange: setSubscribeOpen })] }));
}
