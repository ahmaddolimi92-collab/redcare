"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { useEffect } from "react";
import { DoctorCard } from "./doctor-card";
import { DoctorsFilter } from "./doctors-filter";
import { useLanguage } from "@/components/language-provider";
export function DoctorsList({ doctors }) {
    const { t } = useLanguage();
    const [liveDoctors, setLiveDoctors] = useState(doctors);
    const [search, setSearch] = useState("");
    const [specialty, setSpecialty] = useState("all");
    const [availabilityByDoctor, setAvailabilityByDoctor] = useState({});
    const specialties = useMemo(() => Array.from(new Set(liveDoctors.map((d) => d.specialty))), [liveDoctors]);
    useEffect(() => {
        let mounted = true;
        const refreshDoctors = async () => {
            try {
                const response = await fetch("/api/doctors", { cache: "no-store" });
                if (!response.ok)
                    return;
                const data = (await response.json());
                if (!mounted || !Array.isArray(data) || data.length === 0)
                    return;
                setLiveDoctors(data);
            }
            catch {
                // Keep current list if API is unavailable.
            }
        };
        void refreshDoctors();
        const intervalId = window.setInterval(() => {
            void refreshDoctors();
        }, 6000);
        const onFocus = () => void refreshDoctors();
        window.addEventListener("focus", onFocus);
        return () => {
            mounted = false;
            window.clearInterval(intervalId);
            window.removeEventListener("focus", onFocus);
        };
    }, []);
    useEffect(() => {
        void (async () => {
            try {
                const response = await fetch("/api/availability/doctors");
                if (!response.ok)
                    return;
                const data = (await response.json());
                setAvailabilityByDoctor(data);
            }
            catch {
                // Keep empty schedule if API is unavailable.
            }
        })();
    }, []);
    const filtered = useMemo(() => {
        return liveDoctors.filter((d) => {
            const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase());
            const matchesSpecialty = specialty === "all" || d.specialty === specialty;
            return matchesSearch && matchesSpecialty;
        });
    }, [liveDoctors, search, specialty]);
    return (_jsxs("div", { className: "flex flex-col gap-8", children: [_jsx(DoctorsFilter, { search: search, onSearchChange: setSearch, specialty: specialty, onSpecialtyChange: setSpecialty, specialties: specialties }), filtered.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16 text-center", children: [_jsx("p", { className: "text-lg font-semibold text-foreground", children: t("doctors.empty.title") }), _jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: t("common.try_adjusting") })] })) : (_jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: filtered.map((doctor) => (_jsx(DoctorCard, { doctor: doctor, availability: availabilityByDoctor[doctor.id] ?? [] }, doctor.id))) }))] }));
}
