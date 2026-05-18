"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SmartBookingPanel } from "@/components/scheduling/smart-booking-panel";
import { useLanguage } from "@/components/language-provider";
import { fallbackClinics, fallbackDoctors, fallbackHospitals, fallbackLaboratories } from "@/lib/fallback-data";

function SmartSchedulingInner() {
    const { t, language } = useLanguage();
    const searchParams = useSearchParams();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [targetType, setTargetType] = useState("laboratory");
    const [targetId, setTargetId] = useState("");
    const [options, setOptions] = useState([]);

    useEffect(() => {
        (async () => {
            try {
                const me = await fetch("/api/auth/me");
                if (me.ok) {
                    const data = await me.json();
                    setUser(data.user ?? null);
                }
            }
            finally {
                setLoading(false);
            }
        })();
    }, []);

    useEffect(() => {
        const qType = searchParams.get("targetType");
        const qId = searchParams.get("targetId");
        if (qType && ["doctor", "clinic", "hospital", "laboratory"].includes(qType)) {
            setTargetType(qType);
        }
        if (qId && /^\d+$/.test(qId)) {
            setTargetId(qId);
        }
    }, [searchParams]);

    useEffect(() => {
        (async () => {
            const endpoints = {
                doctor: "/api/doctors",
                clinic: "/api/clinics",
                hospital: "/api/hospitals",
                laboratory: "/api/laboratories",
            };
            const fallbacks = {
                doctor: fallbackDoctors,
                clinic: fallbackClinics,
                hospital: fallbackHospitals,
                laboratory: fallbackLaboratories,
            };
            try {
                const response = await fetch(endpoints[targetType]);
                if (response.ok) {
                    const data = await response.json();
                    setOptions(
                        data.map((item) => ({
                            id: item.id,
                            name:
                                targetType === "laboratory"
                                    ? language === "ar"
                                        ? item.nameAr || item.nameEn || item.name
                                        : item.nameEn || item.name
                                    : item.name,
                        })),
                    );
                    return;
                }
            }
            catch {
                // fallback
            }
            setOptions(
                fallbacks[targetType].map((item) => ({
                    id: item.id,
                    name:
                        targetType === "laboratory"
                            ? language === "ar"
                                ? item.nameAr || item.nameEn || item.name
                                : item.nameEn || item.name
                            : item.name,
                })),
            );
        })();
    }, [targetType, language]);

    const targetName = useMemo(
        () => options.find((item) => String(item.id) === String(targetId))?.name ?? "",
        [options, targetId],
    );

    if (loading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-10 text-muted-foreground">{t("common.loading")}</div>
        );
    }

    if (!user || user.role !== "patient") {
        return (
            <div className="mx-auto max-w-7xl px-4 py-10">
                <p className="text-muted-foreground">{t("scheduling.login_required")}</p>
                <Button asChild className="mt-4">
                    <Link href="/login">{t("common.go_login")}</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="bg-background py-10">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                            {t("scheduling.page_title")}
                        </h1>
                        <p className="text-sm text-muted-foreground">{t("scheduling.page_subtitle")}</p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/patient">{t("scheduling.back_patient")}</Link>
                    </Button>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                    <div className="grid gap-3 md:grid-cols-2">
                        <select
                            value={targetType}
                            onChange={(e) => {
                                setTargetType(e.target.value);
                                setTargetId("");
                            }}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="doctor">{t("dashboard.patient.target.doctor")}</option>
                            <option value="clinic">{t("dashboard.patient.target.clinic")}</option>
                            <option value="hospital">{t("dashboard.patient.target.hospital")}</option>
                            <option value="laboratory">{t("dashboard.patient.target.laboratory")}</option>
                        </select>
                        <select
                            value={targetId}
                            onChange={(e) => setTargetId(e.target.value)}
                            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">{t("scheduling.choose_provider")}</option>
                            {options.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {targetId ? (
                    <SmartBookingPanel
                        targetType={targetType}
                        targetId={Number(targetId)}
                        targetName={targetName}
                    />
                ) : (
                    <p className="text-sm text-muted-foreground">{t("scheduling.choose_provider")}</p>
                )}
            </div>
        </div>
    );
}

export default function SmartSchedulingPage() {
    return (
        <Suspense fallback={<div className="py-10 text-center text-muted-foreground">…</div>}>
            <SmartSchedulingInner />
        </Suspense>
    );
}
