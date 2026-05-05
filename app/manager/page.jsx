"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
export default function ManagerPage() {
    const { t, language } = useLanguage();
    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const totalBookings = Math.max(Number(stats?.totalBookings ?? 0), bookings.length);
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const meResponse = await fetch("/api/auth/me");
                if (!meResponse.ok) {
                    setUser(null);
                    return;
                }
                const me = await meResponse.json();
                if (!me.user || me.user.role !== "manager") {
                    setUser(null);
                    return;
                }
                setUser(me.user);
                const [bookingsResponse, overviewResponse] = await Promise.all([
                    fetch("/api/manager/bookings"),
                    fetch("/api/manager/overview"),
                ]);
                if (bookingsResponse.ok)
                    setBookings(await bookingsResponse.json());
                else
                    setBookings([]);
                if (overviewResponse.ok) {
                    const overview = await overviewResponse.json();
                    setStats(overview.stats);
                    setUsers(overview.users ?? []);
                }
                else {
                    setStats(null);
                    setUsers([]);
                }
            }
            catch {
                setBookings([]);
                setStats(null);
                setUsers([]);
            }
            finally {
                setLoading(false);
            }
        };
        load();
    }, []);
    const logout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/login";
    };
    if (loading) {
        return _jsx("div", { className: "mx-auto max-w-7xl px-4 py-10 text-muted-foreground", children: t("common.loading") });
    }
    if (!user) {
        return (_jsxs("div", { className: "mx-auto max-w-7xl px-4 py-10", children: [_jsx("p", { className: "text-muted-foreground", children: t("manager.login_required") }), _jsx(Button, { asChild: true, className: "mt-4", children: _jsx(Link, { href: "/login", children: t("common.go_login") }) })] }));
    }
    return (_jsx("div", { className: "bg-background py-10", children: _jsxs("div", { className: "mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5", children: [_jsxs("div", { children: [_jsx("h1", { className: "font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground", children: t("manager.title") }), _jsx("p", { className: "text-sm text-muted-foreground", children: t("manager.welcome").replace("{name}", user.fullName) })] }), _jsx(Button, { variant: "outline", onClick: logout, children: t("common.logout") })] }), _jsxs("div", { className: "rounded-xl border border-border bg-card p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-foreground", children: t("manager.overview") }), _jsx("div", { className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4", children: [
                                { label: t("manager.total_users"), value: stats?.totalUsers ?? 0 },
                                { label: t("manager.patients"), value: stats?.totalPatients ?? 0 },
                                { label: t("manager.providers"), value: stats?.totalProviders ?? 0 },
                                { label: t("manager.bookings"), value: totalBookings },
                            ].map((item) => (_jsxs("div", { className: "rounded-lg border border-border bg-background/50 p-3 text-center", children: [_jsx("p", { className: "text-xl font-bold text-foreground", children: item.value }), _jsx("p", { className: "text-xs text-muted-foreground", children: item.label })] }, item.label))) })] }), _jsxs("div", { className: "rounded-xl border border-border bg-card p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-foreground", children: t("manager.all_bookings") }), bookings.length === 0 ? (_jsx("p", { className: "mt-3 text-sm text-muted-foreground", children: t("manager.no_bookings") })) : (_jsx("div", { className: "mt-4 overflow-x-auto", children: _jsxs("table", { className: "w-full min-w-[760px] text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border text-left text-muted-foreground", children: [_jsx("th", { className: "pb-2", children: t("dashboard.provider.patient") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.type") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.target") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.appointment") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.status") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.notes") })] }) }), _jsx("tbody", { children: bookings.map((booking) => (_jsxs("tr", { className: "border-b border-border/50 text-foreground", children: [_jsx("td", { className: "py-2", children: booking.patientName }), _jsx("td", { className: "py-2 capitalize", children: t(`dashboard.patient.target.${booking.targetType}`) }), _jsx("td", { className: "py-2", children: booking.targetName ?? "-" }), _jsx("td", { className: "py-2", children: new Date(booking.appointmentAt).toLocaleString(language === "ar" ? "ar" : "en-US") }), _jsx("td", { className: "py-2 capitalize", children: t(`status.${booking.status}`) }), _jsx("td", { className: "py-2", children: booking.notes ?? "-" })] }, booking.id))) })] }) }))] }), _jsxs("div", { className: "rounded-xl border border-border bg-card p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-foreground", children: t("manager.all_accounts") }), users.length === 0 ? (_jsx("p", { className: "mt-3 text-sm text-muted-foreground", children: t("manager.no_users") })) : (_jsx("div", { className: "mt-4 overflow-x-auto", children: _jsxs("table", { className: "w-full min-w-[760px] text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border text-left text-muted-foreground", children: [_jsx("th", { className: "pb-2", children: t("manager.name") }), _jsx("th", { className: "pb-2", children: t("manager.email") }), _jsx("th", { className: "pb-2", children: t("manager.role") }), _jsx("th", { className: "pb-2", children: t("manager.created") })] }) }), _jsx("tbody", { children: users.map((platformUser) => (_jsxs("tr", { className: "border-b border-border/50 text-foreground", children: [_jsx("td", { className: "py-2", children: platformUser.fullName }), _jsx("td", { className: "py-2", children: platformUser.email }), _jsx("td", { className: "py-2 capitalize", children: t(`auth.login.role.${platformUser.role}`) }), _jsx("td", { className: "py-2", children: new Date(platformUser.createdAt).toLocaleString(language === "ar" ? "ar" : "en-US") })] }, platformUser.id))) })] }) }))] })] }) }));
}
