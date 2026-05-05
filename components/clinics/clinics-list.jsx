"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClinicCard } from "./clinic-card";
import { useLanguage } from "@/components/language-provider";
export function ClinicsList({ clinics }) {
    const { t } = useLanguage();
    const [liveClinics, setLiveClinics] = useState(clinics);
    const [search, setSearch] = useState("");
    const [specialty, setSpecialty] = useState("all");
    useEffect(() => {
        let mounted = true;
        const refreshClinics = async () => {
            try {
                const response = await fetch("/api/clinics", { cache: "no-store" });
                if (!response.ok)
                    return;
                const data = (await response.json());
                if (!mounted || !Array.isArray(data) || data.length === 0)
                    return;
                setLiveClinics(data);
            }
            catch {
                // Keep current list if API is unavailable.
            }
        };
        void refreshClinics();
        const intervalId = window.setInterval(() => {
            void refreshClinics();
        }, 6000);
        const onFocus = () => void refreshClinics();
        window.addEventListener("focus", onFocus);
        return () => {
            mounted = false;
            window.clearInterval(intervalId);
            window.removeEventListener("focus", onFocus);
        };
    }, []);
    const allSpecialties = useMemo(() => Array.from(new Set(liveClinics.flatMap((c) => c.specialties))).sort(), [liveClinics]);
    const filtered = useMemo(() => {
        return liveClinics.filter((c) => {
            const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
                c.address.toLowerCase().includes(search.toLowerCase());
            const matchesSpecialty = specialty === "all" || c.specialties.includes(specialty);
            return matchesSearch && matchesSpecialty;
        });
    }, [liveClinics, search, specialty]);
    return (_jsxs("div", { className: "flex flex-col gap-8", children: [_jsxs("div", { className: "flex flex-col gap-3 sm:flex-row", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), _jsx(Input, { placeholder: t("clinics.filter.search"), value: search, onChange: (e) => setSearch(e.target.value), className: "pl-9" })] }), _jsxs(Select, { value: specialty, onValueChange: setSpecialty, children: [_jsx(SelectTrigger, { className: "w-full sm:w-56", children: _jsx(SelectValue, { placeholder: t("doctors.filter.all_specialties") }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "all", children: t("doctors.filter.all_specialties") }), allSpecialties.map((s) => (_jsx(SelectItem, { value: s, children: s }, s)))] })] })] }), filtered.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16 text-center", children: [_jsx("p", { className: "text-lg font-semibold text-foreground", children: t("clinics.empty.title") }), _jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: t("common.try_adjusting") })] })) : (_jsx("div", { className: "flex flex-col gap-5", children: filtered.map((clinic) => (_jsx(ClinicCard, { clinic: clinic }, clinic.id))) }))] }));
}
