"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HospitalCard } from "./hospital-card";
import { useLanguage } from "@/components/language-provider";
const allRegions = [
    { value: "Central", labelKey: "hospitals.region.central" },
    { value: "Westside", labelKey: "hospitals.region.westside" },
    { value: "North District", labelKey: "hospitals.region.north" },
    { value: "South District", labelKey: "hospitals.region.south" },
];
export function HospitalsList({ hospitals }) {
    const { t } = useLanguage();
    const [liveHospitals, setLiveHospitals] = useState(hospitals);
    const [search, setSearch] = useState("");
    const [region, setRegion] = useState("all");
    useEffect(() => {
        let mounted = true;
        const refreshHospitals = async () => {
            try {
                const response = await fetch("/api/hospitals", { cache: "no-store" });
                if (!response.ok)
                    return;
                const data = (await response.json());
                if (!mounted || !Array.isArray(data) || data.length === 0)
                    return;
                setLiveHospitals(data);
            }
            catch {
                // Keep current list if API is unavailable.
            }
        };
        void refreshHospitals();
        const intervalId = window.setInterval(() => {
            void refreshHospitals();
        }, 6000);
        const onFocus = () => void refreshHospitals();
        window.addEventListener("focus", onFocus);
        return () => {
            mounted = false;
            window.clearInterval(intervalId);
            window.removeEventListener("focus", onFocus);
        };
    }, []);
    const filtered = useMemo(() => {
        return liveHospitals.filter((h) => {
            const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) ||
                h.departments.some((d) => d.toLowerCase().includes(search.toLowerCase()));
            const matchesRegion = region === "all" || h.address.includes(region);
            return matchesSearch && matchesRegion;
        });
    }, [liveHospitals, search, region]);
    return (_jsxs("div", { className: "flex flex-col gap-8", children: [_jsxs("div", { className: "flex flex-col gap-3 sm:flex-row", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), _jsx(Input, { placeholder: t("hospitals.filter.search"), value: search, onChange: (e) => setSearch(e.target.value), className: "pl-9" })] }), _jsxs(Select, { value: region, onValueChange: setRegion, children: [_jsx(SelectTrigger, { className: "w-full sm:w-52", children: _jsx(SelectValue, { placeholder: t("hospitals.filter.all_regions") }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "all", children: t("hospitals.filter.all_regions") }), allRegions.map((r) => (_jsx(SelectItem, { value: r.value, children: t(r.labelKey) }, r.value)))] })] })] }), _jsx("div", { className: "grid grid-cols-2 gap-4 md:grid-cols-4", children: [
                    { label: t("hospitals.stats.total_hospitals"), value: liveHospitals.length },
                    { label: t("hospitals.stats.total_beds"), value: liveHospitals.reduce((a, h) => a + h.beds, 0).toLocaleString() },
                    { label: t("hospitals.stats.total_doctors"), value: liveHospitals.reduce((a, h) => a + h.doctors, 0) },
                    { label: t("hospitals.stats.emergency_centers"), value: liveHospitals.filter((h) => h.emergency).length },
                ].map((stat) => (_jsxs("div", { className: "rounded-xl border border-border bg-card p-4 text-center", children: [_jsx("p", { className: "font-[family-name:var(--font-heading)] text-2xl font-bold text-primary", children: stat.value }), _jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: stat.label })] }, stat.label))) }), filtered.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16 text-center", children: [_jsx("p", { className: "text-lg font-semibold text-foreground", children: t("hospitals.empty.title") }), _jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: t("common.try_adjusting") })] })) : (_jsx("div", { className: "grid gap-6 md:grid-cols-2", children: filtered.map((hospital) => (_jsx(HospitalCard, { hospital: hospital }, hospital.id))) }))] }));
}
