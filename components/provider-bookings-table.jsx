"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
export function ProviderBookingsTable() {
    const { t, language } = useLanguage();
    const [bookings, setBookings] = useState([]);
    const [busyId, setBusyId] = useState(null);
    const load = useCallback(async () => {
        const res = await fetch("/api/provider/bookings");
        if (res.ok)
            setBookings(await res.json());
    }, []);
    useEffect(() => {
        void load();
    }, [load]);
    const approve = async (id) => {
        setBusyId(id);
        try {
            const res = await fetch(`/api/provider/bookings/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "confirmed" }),
            });
            if (res.ok)
                await load();
        }
        finally {
            setBusyId(null);
        }
    };
    if (bookings.length === 0) {
        return (_jsx("p", { className: "mt-3 text-sm text-muted-foreground", children: t("dashboard.provider.no_bookings") }));
    }
    return (_jsx("div", { className: "mt-4 overflow-x-auto", children: _jsxs("table", { className: "w-full min-w-[760px] text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border text-left text-muted-foreground", children: [_jsx("th", { className: "pb-2", children: t("dashboard.provider.patient") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.appointment") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.status") }), _jsx("th", { className: "pb-2", children: t("dashboard.patient.notes") }), _jsx("th", { className: "pb-2", children: t("dashboard.provider.actions") })] }) }), _jsx("tbody", { children: bookings.map((booking) => (_jsxs("tr", { className: "border-b border-border/50 text-foreground", children: [_jsx("td", { className: "py-2", children: booking.patientName }), _jsx("td", { className: "py-2", children: new Date(booking.appointmentAt).toLocaleString(language === "ar" ? "ar" : "en-US") }), _jsx("td", { className: "py-2 capitalize", children: t(`status.${booking.status}`) }), _jsx("td", { className: "py-2", children: booking.notes ?? "-" }), _jsx("td", { className: "py-2", children: booking.status === "pending" ? (_jsx(Button, { type: "button", size: "sm", variant: "default", disabled: busyId === booking.id, onClick: () => void approve(booking.id), children: busyId === booking.id ? t("dashboard.provider.approving") : t("dashboard.provider.approve") })) : (_jsx("span", { className: "text-xs text-muted-foreground", children: "—" })) })] }, booking.id))) })] }) }));
}
