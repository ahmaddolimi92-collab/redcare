"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Bell,
    CalendarClock,
    Loader2,
    MapPin,
    Sparkles,
    TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

export function SmartBookingPanel({
    targetType,
    targetId,
    targetName,
    onSelectSlot,
    onBook,
}) {
    const { t, language } = useLanguage();
    const textDir = language === "ar" ? "rtl" : "ltr";
    const [userArea, setUserArea] = useState("");
    const [testType, setTestType] = useState(
        targetType === "laboratory" ? "analysis" : "general",
    );
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [bestSlot, setBestSlot] = useState(null);
    const [branches, setBranches] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState("");
    const [booking, setBooking] = useState(false);
    const [error, setError] = useState("");

    const loadNotifications = useCallback(async () => {
        try {
            const response = await fetch(
                `/api/smart-scheduling/notifications?language=${encodeURIComponent(language)}`,
            );
            if (response.ok) {
                setNotifications(await response.json());
            }
        }
        catch {
            setNotifications([]);
        }
    }, [language]);

    useEffect(() => {
        loadNotifications();
    }, [loadNotifications]);

    const loadSuggestions = async () => {
        if (!targetType || !targetId) {
            setError(t("scheduling.select_target"));
            return;
        }
        setLoading(true);
        setError("");
        try {
            const params = new URLSearchParams({
                targetType,
                targetId: String(targetId),
                language,
                userArea,
                testType,
            });
            const [suggestRes, branchRes] = await Promise.all([
                fetch(`/api/smart-scheduling/suggest?${params}`),
                targetType === "laboratory"
                    ? fetch(
                          `/api/smart-scheduling/branches?language=${language}&userArea=${encodeURIComponent(userArea)}&testType=${testType}`,
                      )
                    : Promise.resolve(null),
            ]);

            if (!suggestRes.ok) {
                const data = await suggestRes.json();
                setError(data.message ?? t("scheduling.load_error"));
                return;
            }
            const data = await suggestRes.json();
            setSuggestions(data.suggestions ?? []);
            setBestSlot(data.bestSlot ?? null);
            if (data.bestSlot?.value) {
                setSelectedSlot(data.bestSlot.value);
                onSelectSlot?.(data.bestSlot.value);
            }

            if (branchRes?.ok) {
                const branchData = await branchRes.json();
                setBranches(branchData.branches ?? []);
            }
            else {
                setBranches([]);
            }
        }
        catch {
            setError(t("scheduling.load_error"));
        }
        finally {
            setLoading(false);
        }
    };

    const confirmBooking = async () => {
        if (!selectedSlot || !targetType || !targetId)
            return;
        setBooking(true);
        setError("");
        try {
            const response = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    targetType,
                    targetId: Number(targetId),
                    appointmentAt: selectedSlot,
                    notes: t("scheduling.booking_note"),
                    language,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? t("scheduling.book_error"));
                return;
            }
            onBook?.();
            await loadNotifications();
        }
        catch {
            setError(t("scheduling.book_error"));
        }
        finally {
            setBooking(false);
        }
    };

    const markNotificationsRead = async () => {
        await fetch(`/api/smart-scheduling/notifications?language=${language}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        await loadNotifications();
    };

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <div className="rounded-xl border border-primary/20 bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2 text-primary">
                        <Sparkles className="h-5 w-5" />
                        <h2 className="text-lg font-semibold text-foreground">
                            {t("scheduling.title")}
                        </h2>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{t("scheduling.subtitle")}</p>
                    {targetName ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                            {targetName} · {t(`dashboard.patient.target.${targetType}`)}
                        </p>
                    ) : null}
                </div>
                {unreadCount > 0 ? (
                    <Button type="button" size="sm" variant="outline" onClick={markNotificationsRead}>
                        <Bell className="mr-1 h-4 w-4" />
                        {t("scheduling.mark_read")} ({unreadCount})
                    </Button>
                ) : null}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div>
                    <label className="text-xs text-muted-foreground">{t("scheduling.your_area")}</label>
                    <Input
                        className="mt-1"
                        value={userArea}
                        onChange={(e) => setUserArea(e.target.value)}
                        placeholder={t("scheduling.area_placeholder")}
                        dir={textDir}
                    />
                </div>
                {targetType === "laboratory" ? (
                    <div>
                        <label className="text-xs text-muted-foreground">
                            {t("scheduling.test_type")}
                        </label>
                        <select
                            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                            value={testType}
                            onChange={(e) => setTestType(e.target.value)}
                        >
                            <option value="analysis">{t("scheduling.test_analysis")}</option>
                            <option value="imaging">{t("scheduling.test_imaging")}</option>
                        </select>
                    </div>
                ) : null}
                <div className="flex items-end">
                    <Button
                        type="button"
                        className="w-full"
                        onClick={loadSuggestions}
                        disabled={loading || !targetId}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {t("scheduling.finding")}
                            </>
                        ) : (
                            t("scheduling.find_best")
                        )}
                    </Button>
                </div>
            </div>

            {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}

            {bestSlot ? (
                <Alert className="mt-4 border-primary/30 bg-primary/5">
                    <CalendarClock className="h-4 w-4" />
                    <AlertDescription dir={textDir}>
                        <span className="font-medium">{t("scheduling.best_slot")}: </span>
                        {bestSlot.label} — {bestSlot.crowdLabel} (~{bestSlot.waitMinutes}{" "}
                        {t("scheduling.min_wait")})
                    </AlertDescription>
                </Alert>
            ) : null}

            {branches.length > 0 ? (
                <div className="mt-4">
                    <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <MapPin className="h-4 w-4" />
                        {t("scheduling.nearest_branches")}
                    </h3>
                    <ul className="mt-2 grid gap-2 md:grid-cols-2">
                        {branches.map((branch) => (
                            <li
                                key={branch.targetId}
                                className="rounded-lg border border-border bg-background/50 p-3 text-sm"
                                dir={textDir}
                            >
                                <p className="font-medium">{branch.name}</p>
                                <p className="text-xs text-muted-foreground">{branch.address}</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    ~{branch.estimatedWaitMinutes} {t("scheduling.min_wait")} ·{" "}
                                    {branch.availableSlots} {t("scheduling.slots")}
                                </p>
                                <Button size="sm" variant="link" className="mt-1 h-auto p-0" asChild>
                                    <Link
                                        href={`/smart-scheduling?targetType=laboratory&targetId=${branch.targetId}`}
                                    >
                                        {t("scheduling.use_branch")}
                                    </Link>
                                </Button>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}

            {suggestions.length > 0 ? (
                <div className="mt-4">
                    <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <TrendingUp className="h-4 w-4" />
                        {t("scheduling.suggested_times")}
                    </h3>
                    <ul className="mt-2 space-y-2">
                        {suggestions.map((slot) => (
                            <li key={slot.value}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedSlot(slot.value);
                                        onSelectSlot?.(slot.value);
                                    }}
                                    className={cn(
                                        "flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-left text-sm transition-colors",
                                        selectedSlot === slot.value
                                            ? "border-primary bg-primary/10"
                                            : "border-border hover:bg-secondary/50",
                                    )}
                                    dir={textDir}
                                >
                                    <span className="font-medium">{slot.label}</span>
                                    <div className="flex flex-wrap gap-2">
                                        {slot.recommended ? (
                                            <Badge>{t("scheduling.recommended")}</Badge>
                                        ) : null}
                                        <Badge
                                            variant={
                                                slot.crowdLevel === "high" ? "destructive" : "secondary"
                                            }
                                        >
                                            {slot.crowdLabel}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                            ~{slot.waitMinutes} {t("scheduling.min_wait")}
                                        </span>
                                    </div>
                                </button>
                            </li>
                        ))}
                    </ul>
                    <Button
                        className="mt-4"
                        onClick={confirmBooking}
                        disabled={booking || !selectedSlot}
                    >
                        {booking ? t("dashboard.patient.saving") : t("scheduling.confirm_booking")}
                    </Button>
                </div>
            ) : null}

            {notifications.length > 0 ? (
                <div className="mt-6 border-t border-border pt-4">
                    <h3 className="text-sm font-medium text-foreground">{t("scheduling.notifications")}</h3>
                    <ul className="mt-2 space-y-2">
                        {notifications.slice(0, 5).map((item) => (
                            <li
                                key={item.id}
                                className={cn(
                                    "rounded-md border px-3 py-2 text-sm",
                                    item.isRead ? "border-border opacity-70" : "border-primary/40 bg-primary/5",
                                )}
                                dir={textDir}
                            >
                                <p className="font-medium">{item.title}</p>
                                <p className="text-xs text-muted-foreground">{item.message}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}
