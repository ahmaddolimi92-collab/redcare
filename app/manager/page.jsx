"use client";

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
    const [aiAnalytics, setAiAnalytics] = useState(null);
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

                const [bookingsResponse, overviewResponse, aiResponse] = await Promise.all([
                    fetch("/api/manager/bookings"),
                    fetch("/api/manager/overview"),
                    fetch("/api/manager/ai-analytics"),
                ]);

                if (bookingsResponse.ok) setBookings(await bookingsResponse.json());
                else setBookings([]);

                if (overviewResponse.ok) {
                    const overview = await overviewResponse.json();
                    setStats(overview.stats);
                    setUsers(overview.users ?? []);
                } else {
                    setStats(null);
                    setUsers([]);
                }

                if (aiResponse.ok) setAiAnalytics(await aiResponse.json());
                else setAiAnalytics(null);
            } catch {
                setBookings([]);
                setStats(null);
                setUsers([]);
                setAiAnalytics(null);
            } finally {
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
        return (
            <div className="mx-auto max-w-7xl px-4 py-10 text-muted-foreground">
                {t("common.loading")}
            </div>
        );
    }

    if (!user) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-10">
                <p className="text-muted-foreground">{t("manager.login_required")}</p>
                <Button asChild className="mt-4">
                    <Link href="/login">{t("common.go_login")}</Link>
                </Button>
            </div>
        );
    }

    const aiTotals = aiAnalytics?.totals ?? {};
    const usage7d = aiAnalytics?.usageLast7Days ?? {};

    return (
        <div className="bg-background py-10">
            <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
                    <div>
                        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                            {t("manager.title")}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {t("manager.welcome").replace("{name}", user.fullName)}
                        </p>
                    </div>
                    <Button variant="outline" onClick={logout}>
                        {t("common.logout")}
                    </Button>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("manager.overview")}</h2>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                            { label: t("manager.total_users"), value: stats?.totalUsers ?? 0 },
                            { label: t("manager.patients"), value: stats?.totalPatients ?? 0 },
                            { label: t("manager.providers"), value: stats?.totalProviders ?? 0 },
                            { label: t("manager.bookings"), value: totalBookings },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-lg border border-border bg-background/50 p-3 text-center"
                            >
                                <p className="text-xl font-bold text-foreground">{item.value}</p>
                                <p className="text-xs text-muted-foreground">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("manager.ai_analytics")}</h2>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {[
                            { label: t("manager.ai_chat_messages"), value: aiTotals.chatMessages ?? 0 },
                            { label: t("manager.ai_chat_sessions"), value: aiTotals.chatSessions ?? 0 },
                            { label: t("manager.ai_lab_uploads"), value: aiTotals.labUploads ?? 0 },
                            {
                                label: t("manager.ai_recommendations"),
                                value: aiTotals.recommendationRuns ?? 0,
                            },
                            { label: t("manager.ai_engaged_users"), value: aiTotals.engagedUsers ?? 0 },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-lg border border-border bg-background/50 p-3 text-center"
                            >
                                <p className="text-xl font-bold text-foreground">{item.value}</p>
                                <p className="text-xs text-muted-foreground">{item.label}</p>
                            </div>
                        ))}
                    </div>
                    <h3 className="mt-6 text-sm font-medium text-foreground">{t("manager.ai_usage_7d")}</h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {[
                            { label: t("manager.ai_chatbot"), value: usage7d.chatbot ?? 0 },
                            { label: t("manager.ai_lab_analyzer"), value: usage7d.lab_analyzer ?? 0 },
                            { label: t("manager.ai_health_insights"), value: usage7d.health_insights ?? 0 },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-center"
                            >
                                <p className="text-lg font-bold text-foreground">{item.value}</p>
                                <p className="text-xs text-muted-foreground">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("manager.all_bookings")}</h2>
                    {bookings.length === 0 ? (
                        <p className="mt-3 text-sm text-muted-foreground">{t("manager.no_bookings")}</p>
                    ) : (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full min-w-[760px] text-sm">
                                <thead>
                                    <tr className="border-b border-border text-left text-muted-foreground">
                                        <th className="pb-2">{t("dashboard.provider.patient")}</th>
                                        <th className="pb-2">{t("dashboard.patient.type")}</th>
                                        <th className="pb-2">{t("dashboard.patient.target")}</th>
                                        <th className="pb-2">{t("dashboard.patient.appointment")}</th>
                                        <th className="pb-2">{t("dashboard.patient.status")}</th>
                                        <th className="pb-2">{t("dashboard.patient.notes")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map((booking) => (
                                        <tr
                                            key={booking.id}
                                            className="border-b border-border/50 text-foreground"
                                        >
                                            <td className="py-2">{booking.patientName}</td>
                                            <td className="py-2 capitalize">
                                                {t(`dashboard.patient.target.${booking.targetType}`)}
                                            </td>
                                            <td className="py-2">{booking.targetName ?? "-"}</td>
                                            <td className="py-2">
                                                {new Date(booking.appointmentAt).toLocaleString(
                                                    language === "ar" ? "ar" : "en-US",
                                                )}
                                            </td>
                                            <td className="py-2 capitalize">
                                                {t(`status.${booking.status}`)}
                                            </td>
                                            <td className="py-2">{booking.notes ?? "-"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("manager.all_accounts")}</h2>
                    {users.length === 0 ? (
                        <p className="mt-3 text-sm text-muted-foreground">{t("manager.no_users")}</p>
                    ) : (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full min-w-[760px] text-sm">
                                <thead>
                                    <tr className="border-b border-border text-left text-muted-foreground">
                                        <th className="pb-2">{t("manager.name")}</th>
                                        <th className="pb-2">{t("manager.email")}</th>
                                        <th className="pb-2">{t("manager.role")}</th>
                                        <th className="pb-2">{t("manager.created")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((platformUser) => (
                                        <tr
                                            key={platformUser.id}
                                            className="border-b border-border/50 text-foreground"
                                        >
                                            <td className="py-2">{platformUser.fullName}</td>
                                            <td className="py-2">{platformUser.email}</td>
                                            <td className="py-2 capitalize">
                                                {t(`auth.login.role.${platformUser.role}`)}
                                            </td>
                                            <td className="py-2">
                                                {new Date(platformUser.createdAt).toLocaleString(
                                                    language === "ar" ? "ar" : "en-US",
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
