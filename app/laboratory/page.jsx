"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { ProviderBookingsTable } from "@/components/provider-bookings-table";

export default function LaboratoryDashboardPage() {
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
                if (!me.user || me.user.role !== "laboratory") {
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

    if (loading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-10 text-muted-foreground">{t("common.loading")}</div>
        );
    }

    if (!user) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-10">
                <p className="text-muted-foreground">{t("dashboard.laboratory.login_required")}</p>
                <Button asChild className="mt-4">
                    <Link href="/login">{t("common.go_login")}</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="bg-background py-10">
            <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
                    <div>
                        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                            {t("dashboard.laboratory.title")}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {t("dashboard.provider.welcome").replace("{name}", user.fullName)}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">{t("dashboard.laboratory.listing_hint")}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="secondary">
                            <Link href="/laboratory/profile">{t("dashboard.laboratory.edit_profile")}</Link>
                        </Button>
                        <Button variant="outline" onClick={logout}>
                            {t("common.logout")}
                        </Button>
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("dashboard.provider.bookings")}</h2>
                    <ProviderBookingsTable />
                </div>
            </div>
        </div>
    );
}
