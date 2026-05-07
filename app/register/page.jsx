"use client";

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
    const [labCategory, setLabCategory] = useState("analysis");
    const [labNameAr, setLabNameAr] = useState("");
    const [labServices, setLabServices] = useState("");
    const [labStaff, setLabStaff] = useState("");
    const [labImage, setLabImage] = useState("");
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
                        labCategory,
                        nameAr: labNameAr.trim() || undefined,
                        labServices,
                        staffCount: labStaff ? Number(labStaff) : undefined,
                        image: labImage.trim() || undefined,
                    },
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? "Registration failed.");
                return;
            }
            if (data.role === "doctor") router.push("/doctor");
            else if (data.role === "clinic") router.push("/clinic");
            else if (data.role === "hospital") router.push("/hospital");
            else if (data.role === "laboratory") router.push("/laboratory");
            else router.push("/patient");
            router.refresh();
        }
        catch {
            setError("Something went wrong. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-background py-12">
            <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 lg:p-8">
                <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                    {t("auth.register.title")}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Choose account type and fill its profile details.
                </p>
                <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
                    <select
                        value={role}
                        onChange={(event) => setRole(event.target.value)}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none"
                    >
                        <option value="patient">{t("auth.login.role.patient")}</option>
                        <option value="doctor">{t("auth.login.role.doctor")}</option>
                        <option value="clinic">{t("auth.login.role.clinic")}</option>
                        <option value="hospital">{t("auth.login.role.hospital")}</option>
                        <option value="laboratory">{t("auth.login.role.laboratory")}</option>
                        <option value="insurance">{t("auth.login.role.insurance")}</option>
                    </select>

                    {role !== "insurance" && (
                        <Input
                            placeholder={t("auth.register.full_name")}
                            value={fullName}
                            onChange={(event) => setFullName(event.target.value)}
                            required
                        />
                    )}
                    {role !== "insurance" && (
                        <Input
                            type="email"
                            placeholder={t("auth.login.email")}
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    )}
                    {role !== "insurance" && (
                        <Input
                            type="password"
                            placeholder={t("auth.register.password_hint")}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            minLength={6}
                            required
                        />
                    )}

                    {role === "insurance" && (
                        <div className="flex flex-col gap-2">
                            <Input
                                placeholder={t("auth.register.insurance_company")}
                                value={organizationName}
                                onChange={(event) => setOrganizationName(event.target.value)}
                                required
                            />
                            <Input
                                placeholder={t("auth.register.phone_optional")}
                                value={phone}
                                onChange={(event) => setPhone(event.target.value)}
                            />
                            <Input
                                placeholder={t("auth.register.website_optional")}
                                value={website}
                                onChange={(event) => setWebsite(event.target.value)}
                            />
                            <select
                                value={insurancePlanType}
                                onChange={(event) => setInsurancePlanType(event.target.value)}
                                className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none"
                            >
                                <option value="Private">{t("insurance.tab.private")}</option>
                                <option value="Public">{t("insurance.tab.public")}</option>
                            </select>
                            <p className="text-xs text-muted-foreground">{t("auth.register.insurance_hint")}</p>
                        </div>
                    )}

                    {role === "doctor" && (
                        <div className="flex flex-col gap-2">
                            <Input
                                placeholder="Specialty (e.g. Cardiology)"
                                value={specialty}
                                onChange={(event) => setSpecialty(event.target.value)}
                            />
                            <Input
                                placeholder="Hospital / Clinic name"
                                value={hospitalName}
                                onChange={(event) => setHospitalName(event.target.value)}
                            />
                            <Input
                                placeholder="Experience (e.g. 5 years)"
                                value={experience}
                                onChange={(event) => setExperience(event.target.value)}
                            />
                        </div>
                    )}

                    {role === "clinic" && (
                        <div className="flex flex-col gap-2">
                            <Input
                                placeholder="Clinic name"
                                value={organizationName}
                                onChange={(event) => setOrganizationName(event.target.value)}
                            />
                            <Input placeholder="Address" value={address} onChange={(event) => setAddress(event.target.value)} />
                            <Input placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
                            <Input
                                placeholder="Specialties (comma separated)"
                                value={specialties}
                                onChange={(event) => setSpecialties(event.target.value)}
                            />
                            <Input
                                placeholder="Working hours (e.g. Mon-Fri: 9:00 AM - 5:00 PM)"
                                value={hours}
                                onChange={(event) => setHours(event.target.value)}
                            />
                            <Input
                                type="number"
                                placeholder="Number of doctors"
                                value={doctorsCount}
                                onChange={(event) => setDoctorsCount(event.target.value)}
                                min={1}
                            />
                        </div>
                    )}

                    {role === "laboratory" && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-foreground">{t("auth.register.lab_category")}</label>
                            <select
                                value={labCategory}
                                onChange={(event) => setLabCategory(event.target.value)}
                                className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none"
                            >
                                <option value="analysis">{t("auth.register.lab_analysis")}</option>
                                <option value="imaging">{t("auth.register.lab_imaging")}</option>
                            </select>
                            <Input
                                placeholder="Laboratory name (English)"
                                value={organizationName}
                                onChange={(event) => setOrganizationName(event.target.value)}
                            />
                            <Input
                                placeholder={t("auth.register.lab_name_ar")}
                                value={labNameAr}
                                onChange={(event) => setLabNameAr(event.target.value)}
                                dir="rtl"
                            />
                            <Input placeholder="Address" value={address} onChange={(event) => setAddress(event.target.value)} />
                            <Input placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
                            <Input
                                placeholder="Working hours (e.g. Sun-Thu: 8:00 AM - 6:00 PM)"
                                value={hours}
                                onChange={(event) => setHours(event.target.value)}
                            />
                            <Input
                                type="number"
                                placeholder={t("auth.register.lab_staff")}
                                value={labStaff}
                                onChange={(event) => setLabStaff(event.target.value)}
                                min={1}
                            />
                            <Input
                                placeholder={t("auth.register.lab_services")}
                                value={labServices}
                                onChange={(event) => setLabServices(event.target.value)}
                            />
                            <Input
                                placeholder={t("auth.register.lab_image")}
                                value={labImage}
                                onChange={(event) => setLabImage(event.target.value)}
                            />
                        </div>
                    )}

                    {role === "hospital" && (
                        <div className="flex flex-col gap-2">
                            <Input
                                placeholder="Hospital name"
                                value={organizationName}
                                onChange={(event) => setOrganizationName(event.target.value)}
                            />
                            <Input placeholder="Address" value={address} onChange={(event) => setAddress(event.target.value)} />
                            <Input placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
                            <Input
                                placeholder="Departments (comma separated)"
                                value={departments}
                                onChange={(event) => setDepartments(event.target.value)}
                            />
                            <Input
                                type="number"
                                placeholder="Beds count"
                                value={beds}
                                onChange={(event) => setBeds(event.target.value)}
                                min={1}
                            />
                            <Input
                                type="number"
                                placeholder="Number of doctors"
                                value={doctorsCount}
                                onChange={(event) => setDoctorsCount(event.target.value)}
                                min={1}
                            />
                            <Input
                                placeholder="Established year (e.g. 2026)"
                                value={established}
                                onChange={(event) => setEstablished(event.target.value)}
                            />
                            <label className="flex items-center gap-2 text-sm text-muted-foreground">
                                <input
                                    type="checkbox"
                                    checked={emergency}
                                    onChange={(event) => setEmergency(event.target.checked)}
                                    className="h-4 w-4 rounded border-border accent-primary"
                                />
                                Has emergency service
                            </label>
                        </div>
                    )}

                    {error ? <p className="text-sm text-destructive">{error}</p> : null}
                    <Button type="submit" disabled={loading}>
                        {loading ? t("auth.register.creating") : t("auth.register.create")}
                    </Button>
                </form>
                <p className="mt-4 text-sm text-muted-foreground">
                    {t("auth.register.have_account")}{" "}
                    <Link href="/login" className="font-medium text-primary hover:underline">
                        {t("auth.login.title")}
                    </Link>
                </p>
            </div>
        </div>
    );
}
