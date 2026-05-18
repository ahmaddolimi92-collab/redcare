"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";
import { fallbackClinics, fallbackDoctors, fallbackHospitals, fallbackLaboratories, } from "@/lib/fallback-data";
function toYmd(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}
function buildAvailableSlots(slots, unavailableDates, dayNames, daysAhead = 14) {
    const options = [];
    const now = new Date();
    const blocked = new Set(unavailableDates);
    for (let offset = 0; offset <= daysAhead; offset += 1) {
        const date = new Date(now);
        date.setDate(now.getDate() + offset);
        const day = date.getDay();
        const dateYmd = toYmd(date);
        if (blocked.has(dateYmd))
            continue;
        const daySlots = slots.filter((slot) => slot.isActive && slot.dayOfWeek === day);
        for (const slot of daySlots) {
            const [startHour, startMinute] = slot.startTime.slice(0, 5).split(":").map(Number);
            const [endHour, endMinute] = slot.endTime.slice(0, 5).split(":").map(Number);
            const start = new Date(date);
            start.setHours(startHour, startMinute, 0, 0);
            const end = new Date(date);
            end.setHours(endHour, endMinute, 0, 0);
            for (let time = new Date(start); time < end; time = new Date(time.getTime() + 30 * 60 * 1000)) {
                if (time <= now)
                    continue;
                const isoLocal = `${toYmd(time)}T${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}`;
                options.push({
                    value: isoLocal,
                    label: `${dayNames[day]} ${toYmd(time)} - ${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}`,
                });
            }
        }
    }
    return options;
}
function PatientPageInner() {
    const searchParams = useSearchParams();
    const { t, language } = useLanguage();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookings, setBookings] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [clinics, setClinics] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [laboratories, setLaboratories] = useState([]);
    const [targetType, setTargetType] = useState("doctor");
    const [targetId, setTargetId] = useState("");
    const [preferredTargetId, setPreferredTargetId] = useState(null);
    const [appointmentAt, setAppointmentAt] = useState("");
    const [availabilitySlots, setAvailabilitySlots] = useState([]);
    const [unavailableDates, setUnavailableDates] = useState([]);
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const loadData = async () => {
        setLoading(true);
        setError("");
        try {
            const meResponse = await fetch("/api/auth/me");
            if (!meResponse.ok) {
                setUser(null);
                return;
            }
            const me = await meResponse.json();
            if (!me.user || me.user.role !== "patient") {
                setUser(null);
                return;
            }
            setUser(me.user);
            const [bookingsResponse, doctorsResponse, clinicsResponse, hospitalsResponse, laboratoriesResponse,] = await Promise.all([
                fetch("/api/bookings"),
                fetch("/api/doctors"),
                fetch("/api/clinics"),
                fetch("/api/hospitals"),
                fetch("/api/laboratories"),
            ]);
            if (bookingsResponse.ok)
                setBookings(await bookingsResponse.json());
            if (doctorsResponse.ok) {
                const doctorsData = (await doctorsResponse.json());
                setDoctors(doctorsData.map((item) => ({ id: item.id, name: item.name })));
            }
            else {
                setDoctors(fallbackDoctors.map((item) => ({ id: item.id, name: item.name })));
            }
            if (clinicsResponse.ok) {
                const clinicsData = (await clinicsResponse.json());
                setClinics(clinicsData.map((item) => ({ id: item.id, name: item.name })));
            }
            else {
                setClinics(fallbackClinics.map((item) => ({ id: item.id, name: item.name })));
            }
            if (hospitalsResponse.ok) {
                const hospitalsData = (await hospitalsResponse.json());
                setHospitals(hospitalsData.map((item) => ({ id: item.id, name: item.name })));
            }
            else {
                setHospitals(fallbackHospitals.map((item) => ({ id: item.id, name: item.name })));
            }
            if (laboratoriesResponse.ok) {
                const laboratoriesData = (await laboratoriesResponse.json());
                setLaboratories(laboratoriesData.map((item) => ({
                    id: item.id,
                    name: (language === "ar" ? (item.nameAr || item.nameEn) : (item.nameEn || item.name)) || item.name,
                })));
            }
            else {
                setLaboratories(fallbackLaboratories.map((item) => ({
                    id: item.id,
                    name: (language === "ar" ? (item.nameAr || item.nameEn) : (item.nameEn || item.name)) || item.name,
                })));
            }
        }
        catch {
            setDoctors(fallbackDoctors.map((item) => ({ id: item.id, name: item.name })));
            setClinics(fallbackClinics.map((item) => ({ id: item.id, name: item.name })));
            setHospitals(fallbackHospitals.map((item) => ({ id: item.id, name: item.name })));
            setLaboratories(fallbackLaboratories.map((item) => ({
                id: item.id,
                name: (language === "ar" ? (item.nameAr || item.nameEn) : (item.nameEn || item.name)) || item.name,
            })));
            setError("Failed to load patient data.");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadData();
    }, []);
    const currentOptions = useMemo(() => {
        if (targetType === "doctor")
            return doctors;
        if (targetType === "clinic")
            return clinics;
        if (targetType === "laboratory")
            return laboratories;
        return hospitals;
    }, [targetType, doctors, clinics, hospitals, laboratories]);
    useEffect(() => {
        if (currentOptions.length === 0) {
            setTargetId("");
            return;
        }
        if (preferredTargetId && currentOptions.some((item) => String(item.id) === preferredTargetId)) {
            setTargetId(preferredTargetId);
            setPreferredTargetId(null);
            return;
        }
        if (!targetId || !currentOptions.some((item) => String(item.id) === targetId)) {
            setTargetId(String(currentOptions[0].id));
            return;
        }
    }, [currentOptions, preferredTargetId, targetId]);
    useEffect(() => {
        const queryType = searchParams.get("targetType");
        const queryTargetId = searchParams.get("targetId");
        if (queryType && ["doctor", "clinic", "hospital", "laboratory"].includes(queryType)) {
            setTargetType(queryType);
        }
        if (queryTargetId && /^\d+$/.test(queryTargetId)) {
            setPreferredTargetId(queryTargetId);
            setTargetId(queryTargetId);
        }
        else {
            setPreferredTargetId(null);
        }
    }, [searchParams]);
    useEffect(() => {
        if (!targetId) {
            setAvailabilitySlots([]);
            setUnavailableDates([]);
            setAppointmentAt("");
            return;
        }
        void (async () => {
            try {
                const response = await fetch(`/api/availability?targetType=${targetType}&targetId=${targetId}`);
                if (!response.ok)
                    return;
                const data = (await response.json());
                setAvailabilitySlots(data.availability ?? []);
                setUnavailableDates((data.unavailableDates ?? []).map((item) => item.unavailableDate));
            }
            catch {
                setAvailabilitySlots([]);
                setUnavailableDates([]);
            }
        })();
    }, [targetType, targetId]);
    const availableSlotOptions = useMemo(() => buildAvailableSlots(availabilitySlots, unavailableDates, [
        t("day.sunday"),
        t("day.monday"),
        t("day.tuesday"),
        t("day.wednesday"),
        t("day.thursday"),
        t("day.friday"),
        t("day.saturday"),
    ], 14), [availabilitySlots, unavailableDates, t]);
    useEffect(() => {
        if (availableSlotOptions.length > 0) {
            if (!availableSlotOptions.some((item) => item.value === appointmentAt)) {
                setAppointmentAt(availableSlotOptions[0].value);
            }
        }
        else {
            setAppointmentAt("");
        }
    }, [availableSlotOptions, appointmentAt]);
    const submitBooking = async (event) => {
        event.preventDefault();
        if (!targetId)
            return;
        setSaving(true);
        setError("");
        try {
            const response = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    targetType,
                    targetId: Number(targetId),
                    appointmentAt,
                    notes,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? "Failed to create booking.");
                return;
            }
            setAppointmentAt("");
            setNotes("");
            await loadData();
        }
        catch {
            setError("Failed to create booking.");
        }
        finally {
            setSaving(false);
        }
    };
    const logout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/login";
    };
    if (loading) {
        return _jsx("div", { className: "mx-auto max-w-7xl px-4 py-10 text-muted-foreground", children: t("common.loading") });
    }
    if (!user) {
        return (_jsxs("div", { className: "mx-auto max-w-7xl px-4 py-10", children: [_jsx("p", { className: "text-muted-foreground", children: t("dashboard.patient.login_required") }), _jsx(Button, { asChild: true, className: "mt-4", children: _jsx(Link, { href: "/login", children: t("common.go_login") }) })] }));
    }
    return (_jsx("div", { className: "bg-background py-10", children: _jsxs("div", { className: "mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5", children: [_jsxs("div", { children: [_jsx("h1", { className: "font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground", children: t("dashboard.patient.title") }), _jsx("p", { className: "text-sm text-muted-foreground", children: t("dashboard.patient.welcome").replace("{name}", user.fullName) })] }), _jsx(Button, { variant: "outline", asChild: true, children: _jsx(Link, { href: "/smart-scheduling", children: t("scheduling.open") }) }), _jsx(Button, { variant: "outline", onClick: logout, children: t("common.logout") })] }), _jsxs("div", { className: "rounded-xl border border-border bg-card p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-foreground", children: t("dashboard.patient.create_booking") }), _jsxs("form", { onSubmit: submitBooking, className: "mt-4 grid gap-3 md:grid-cols-2", children: [_jsxs("select", { value: targetType, onChange: (event) => setTargetType(event.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm", children: [_jsx("option", { value: "doctor", children: t("dashboard.patient.target.doctor") }), _jsx("option", { value: "clinic", children: t("dashboard.patient.target.clinic") }), _jsx("option", { value: "hospital", children: t("dashboard.patient.target.hospital") }), _jsx("option", { value: "laboratory", children: t("dashboard.patient.target.laboratory") })] }), _jsx("select", { value: targetId, onChange: (event) => setTargetId(event.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm", disabled: currentOptions.length === 0, required: true, children: currentOptions.length === 0 ? (_jsx("option", { value: "", children: language === "ar" ? "لا توجد جهات متاحة" : "No available targets" })) : (currentOptions.map((item) => (_jsx("option", { value: item.id, children: item.name }, item.id)))) }), _jsx("select", { value: appointmentAt, onChange: (event) => setAppointmentAt(event.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm", required: true, children: availableSlotOptions.length === 0 ? (_jsx("option", { value: "", children: t("dashboard.patient.no_slots") })) : (availableSlotOptions.map((slot) => (_jsx("option", { value: slot.value, children: slot.label }, slot.value)))) }), _jsx(Input, { placeholder: t("dashboard.patient.notes_optional"), value: notes, onChange: (event) => setNotes(event.target.value) }), _jsxs("div", { className: "md:col-span-2", children: [error ? _jsx("p", { className: "mb-2 text-sm text-destructive", children: error }) : null, _jsx(Button, { type: "submit", disabled: saving || availableSlotOptions.length === 0, children: saving ? t("dashboard.patient.saving") : t("dashboard.patient.create") })] })] })] }), _jsxs("div", { className: "rounded-xl border border-border bg-card p-5", children: [_jsx("h2", { className: "text-lg font-semibold text-foreground", children: t("dashboard.patient.my_bookings") }), bookings.length === 0 ? (_jsx("p", { className: "mt-3 text-sm text-muted-foreground", children: t("dashboard.patient.no_bookings") })) : (_jsx("div", { className: "mt-4 overflow-x-auto", children: _jsxs("table", { className: "w-full min-w-[700px] text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border text-left text-muted-foreground", children: [_jsx("th", { className: "pb-2", children: t("dashboard.patient.type") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.target") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.appointment") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.status") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.notes") })] }) }), _jsx("tbody", { children: bookings.map((booking) => (_jsxs("tr", { className: "border-b border-border/50 text-foreground", children: [_jsx("td", { className: "py-2 capitalize", children: t(`dashboard.patient.target.${booking.targetType}`) }), _jsx("td", { className: "py-2", children: booking.targetName ?? `#${booking.targetId}` }), _jsx("td", { className: "py-2", children: new Date(booking.appointmentAt).toLocaleString(language === "ar" ? "ar" : "en-US") }), _jsx("td", { className: "py-2 capitalize", children: t(`status.${booking.status}`) }), _jsx("td", { className: "py-2", children: booking.notes ?? "-" })] }, booking.id))) })] }) }))] })] }) }));
}

export default function PatientPage() {
    return (_jsx(Suspense, { fallback: _jsx("div", { className: "mx-auto max-w-7xl px-4 py-10 text-muted-foreground", children: "…" }), children: _jsx(PatientPageInner, {}) }));
}
