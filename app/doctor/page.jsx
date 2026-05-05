"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { ProviderBookingsTable } from "@/components/provider-bookings-table";
export default function DoctorDashboardPage() {
    const { t } = useLanguage();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const meResponse = await fetch("/api/auth/me");
                if (!meResponse.ok) {
                    setUser(null);
                    return;
                }
                const me = await meResponse.json();
                if (!me.user || me.user.role !== "doctor") {
                    setUser(null);
                    return;
                }
                setUser(me.user);
            }
            finally {
                setLoading(false);
            }
        };
        void loadData();
    }, []);
    const logout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/login";
    };
    if (loading)
        return _jsx("div", { className: "mx-auto max-w-7xl px-4 py-10 text-muted-foreground", children: t("common.loading") });
    if (!user) {
        return (_jsxs("div", { className: "mx-auto max-w-7xl px-4 py-10", children: [_jsx("p", { className: "text-muted-foreground", children: t("dashboard.provider.login_required_doctor") }), _jsx(Button, { asChild: true, className: "mt-4", children: _jsx(Link, { href: "/login", children: t("common.go_login") }) })] }));
    }
    return (_jsx("div", { className: "bg-background py-10", children: _jsxs("div", { className: "mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5", children: [_jsxs("div", { children: [_jsx("h1", { className: "font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground", children: t("dashboard.doctor.title") }), _jsx("p", { className: "text-sm text-muted-foreground", children: t("dashboard.provider.welcome").replace("{name}", user.fullName) })] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx(Button, { variant: "secondary", asChild: true, children: _jsx(Link, { href: "/doctor/profile", children: t("dashboard.doctor.profile_link") }) }), _jsx(Button, { variant: "outline", onClick: logout, children: t("common.logout") })] })] }), _jsxs("div", { className: "rounded-xl border border-border bg-card p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-foreground", children: t("dashboard.provider.bookings") }), _jsx(ProviderBookingsTable, {})] })] }) }));
}
