"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";
export default function RegisterPage() {
    const router = useRouter();
    const { t } = useLanguage();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("patient");
    const [specialty, setSpecialty] = useState("");
    const [hospitalName, setHospitalName] = useState("");
    const [organizationName, setOrganizationName] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [website, setWebsite] = useState("");
    const [hours, setHours] = useState("");
    const [experience, setExperience] = useState("");
    const [specialties, setSpecialties] = useState("");
    const [departments, setDepartments] = useState("");
    const [doctorsCount, setDoctorsCount] = useState("");
    const [beds, setBeds] = useState("");
    const [established, setEstablished] = useState("");
    const [emergency, setEmergency] = useState(false);
    const [insurancePlanType, setInsurancePlanType] = useState("Private");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const onSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (role === "insurance") {
                if (!organizationName.trim()) {
                    setError(t("auth.register.insurance_name_required"));
                    setLoading(false);
                    return;
                }
                const response = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        role: "insurance",
                        profile: {
                            organizationName,
                            phone,
                            website: website.trim() || undefined,
                            planType: insurancePlanType,
                        },
                    }),
                });
                const data = await response.json();
                if (!response.ok) {
                    setError(data.message ?? "Registration failed.");
                    return;
                }
                router.push("/insurance");
                router.refresh();
                return;
            }
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    fullName,
                    email,
                    password,
                    role,
                    profile: {
                        specialty,
                        hospitalName,
                        experience,
                        organizationName,
                        address,
                        phone,
                        specialties,
                        departments,
                        hours,
                        doctorsCount: doctorsCount ? Number(doctorsCount) : undefined,
                        beds: beds ? Number(beds) : undefined,
                        established,
                        emergency,
                    },
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? "Registration failed.");
                return;
            }
            if (data.role === "doctor")
                router.push("/doctor");
            else if (data.role === "clinic")
                router.push("/clinic");
            else if (data.role === "hospital")
                router.push("/hospital");
            else
                router.push("/patient");
            router.refresh();
        }
        catch {
            setError("Something went wrong. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "bg-background py-12", children: _jsxs("div", { className: "mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 lg:p-8", children: [_jsx("h1", { className: "font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground", children: t("auth.register.title") }), _jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "Choose account type and fill its profile details." }), _jsxs("form", { onSubmit: onSubmit, className: "mt-6 flex flex-col gap-4", children: [_jsxs("select", { value: role, onChange: (event) => setRole(event.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm outline-none", children: [_jsx("option", { value: "patient", children: t("auth.login.role.patient") }), _jsx("option", { value: "doctor", children: t("auth.login.role.doctor") }), _jsx("option", { value: "clinic", children: t("auth.login.role.clinic") }), _jsx("option", { value: "hospital", children: t("auth.login.role.hospital") }), _jsx("option", { value: "insurance", children: t("auth.login.role.insurance") })] }), role !== "insurance" && _jsx(Input, { placeholder: t("auth.register.full_name"), value: fullName, onChange: (event) => setFullName(event.target.value), required: true }), role !== "insurance" && _jsx(Input, { type: "email", placeholder: t("auth.login.email"), value: email, onChange: (event) => setEmail(event.target.value), required: true }), role !== "insurance" && _jsx(Input, { type: "password", placeholder: t("auth.register.password_hint"), value: password, onChange: (event) => setPassword(event.target.value), minLength: 6, required: true }), role === "insurance" && (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Input, { placeholder: t("auth.register.insurance_company"), value: organizationName, onChange: (event) => setOrganizationName(event.target.value), required: true }), _jsx(Input, { placeholder: t("auth.register.phone_optional"), value: phone, onChange: (event) => setPhone(event.target.value) }), _jsx(Input, { placeholder: t("auth.register.website_optional"), value: website, onChange: (event) => setWebsite(event.target.value) }), _jsxs("select", { value: insurancePlanType, onChange: (event) => setInsurancePlanType(event.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm outline-none", children: [_jsx("option", { value: "Private", children: t("insurance.tab.private") }), _jsx("option", { value: "Public", children: t("insurance.tab.public") })] }), _jsx("p", { className: "text-xs text-muted-foreground", children: t("auth.register.insurance_hint") })] })), role === "doctor" && (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Input, { placeholder: "Specialty (e.g. Cardiology)", value: specialty, onChange: (event) => setSpecialty(event.target.value) }), _jsx(Input, { placeholder: "Hospital / Clinic name", value: hospitalName, onChange: (event) => setHospitalName(event.target.value) }), _jsx(Input, { placeholder: "Experience (e.g. 5 years)", value: experience, onChange: (event) => setExperience(event.target.value) })] })), role === "clinic" && (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Input, { placeholder: "Clinic name", value: organizationName, onChange: (event) => setOrganizationName(event.target.value) }), _jsx(Input, { placeholder: "Address", value: address, onChange: (event) => setAddress(event.target.value) }), _jsx(Input, { placeholder: "Phone", value: phone, onChange: (event) => setPhone(event.target.value) }), _jsx(Input, { placeholder: "Specialties (comma separated)", value: specialties, onChange: (event) => setSpecialties(event.target.value) }), _jsx(Input, { placeholder: "Working hours (e.g. Mon-Fri: 9:00 AM - 5:00 PM)", value: hours, onChange: (event) => setHours(event.target.value) }), _jsx(Input, { type: "number", placeholder: "Number of doctors", value: doctorsCount, onChange: (event) => setDoctorsCount(event.target.value), min: 1 })] })), role === "hospital" && (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Input, { placeholder: "Hospital name", value: organizationName, onChange: (event) => setOrganizationName(event.target.value) }), _jsx(Input, { placeholder: "Address", value: address, onChange: (event) => setAddress(event.target.value) }), _jsx(Input, { placeholder: "Phone", value: phone, onChange: (event) => setPhone(event.target.value) }), _jsx(Input, { placeholder: "Departments (comma separated)", value: departments, onChange: (event) => setDepartments(event.target.value) }), _jsx(Input, { type: "number", placeholder: "Beds count", value: beds, onChange: (event) => setBeds(event.target.value), min: 1 }), _jsx(Input, { type: "number", placeholder: "Number of doctors", value: doctorsCount, onChange: (event) => setDoctorsCount(event.target.value), min: 1 }), _jsx(Input, { placeholder: "Established year (e.g. 2026)", value: established, onChange: (event) => setEstablished(event.target.value) }), _jsxs("label", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [_jsx("input", { type: "checkbox", checked: emergency, onChange: (event) => setEmergency(event.target.checked), className: "h-4 w-4 rounded border-border accent-primary" }), "Has emergency service"] })] })), error ? _jsx("p", { className: "text-sm text-destructive", children: error }) : null, _jsx(Button, { type: "submit", disabled: loading, children: loading ? t("auth.register.creating") : t("auth.register.create") })] }), _jsxs("p", { className: "mt-4 text-sm text-muted-foreground", children: [t("auth.register.have_account"), " ", _jsx(Link, { href: "/login", className: "font-medium text-primary hover:underline", children: t("auth.login.title") })] })] }) }));
}
