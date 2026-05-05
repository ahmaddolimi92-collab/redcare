"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/components/language-provider";
export function DoctorsFilter({ search, onSearchChange, specialty, onSpecialtyChange, specialties, }) {
    const { t } = useLanguage();
    return (_jsxs("div", { className: "flex flex-col gap-3 sm:flex-row", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), _jsx(Input, { placeholder: t("doctors.filter.search"), value: search, onChange: (e) => onSearchChange(e.target.value), className: "pl-9" })] }), _jsxs(Select, { value: specialty, onValueChange: onSpecialtyChange, children: [_jsx(SelectTrigger, { className: "w-full sm:w-52", children: _jsx(SelectValue, { placeholder: t("doctors.filter.all_specialties") }) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "all", children: t("doctors.filter.all_specialties") }), specialties.map((s) => (_jsx(SelectItem, { value: s, children: s }, s)))] })] })] }));
}
