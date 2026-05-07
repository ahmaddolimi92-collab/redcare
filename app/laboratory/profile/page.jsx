"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";

export default function LaboratoryProfilePage() {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [bootIssue, setBootIssue] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [email, setEmail] = useState("");
    const [nameEn, setNameEn] = useState("");
    const [nameAr, setNameAr] = useState("");
    const [category, setCategory] = useState("analysis");
    const [image, setImage] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [hours, setHours] = useState("");
    const [staff, setStaff] = useState("");
    const [servicesText, setServicesText] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            setError("");
            try {
                const res = await fetch("/api/laboratory/profile");
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    if (!cancelled) setBootIssue(res.status);
                    return;
                }
                if (!cancelled) {
                    setBootIssue(null);
                    setEmail(data.email ?? "");
                    setNameEn(data.nameEn ?? "");
                    setNameAr(data.nameAr ?? "");
                    setCategory(data.category === "imaging" ? "imaging" : "analysis");
                    setImage(data.image ?? "");
                    setAddress(data.address ?? "");
                    setPhone(data.phone ?? "");
                    setHours(data.hours ?? "");
                    setStaff(data.staff != null ? String(data.staff) : "");
                    setServicesText(Array.isArray(data.services) ? data.services.join(", ") : "");
                }
            }
            catch {
                if (!cancelled) setBootIssue(0);
            }
            finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    async function onSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);
        try {
            const body = {
                nameEn: nameEn.trim() || undefined,
                nameAr: nameAr.trim() || undefined,
                category,
                image: image.trim() || undefined,
                address: address.trim() || undefined,
                phone: phone.trim() || undefined,
                hours: hours.trim() || undefined,
                staff: staff !== "" ? Number(staff) : undefined,
                services: servicesText.trim() || undefined,
                currentPassword: currentPassword || undefined,
                newPassword: newPassword || undefined,
            };
            const res = await fetch("/api/laboratory/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? t("laboratory.profile.error"));
                return;
            }
            setSuccess(t("laboratory.profile.success"));
            if (data.fullName) setNameEn(data.fullName);
            setCurrentPassword("");
            setNewPassword("");
        }
        catch {
            setError(t("laboratory.profile.error"));
        }
        finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10 text-muted-foreground">{t("common.loading")}</div>
        );
    }

    if (bootIssue === 401) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10">
                <p className="text-muted-foreground">{t("laboratory.profile.load_unauthorized")}</p>
                <Button asChild className="mt-4">
                    <Link href="/login">{t("common.go_login")}</Link>
                </Button>
            </div>
        );
    }
    if (bootIssue === 404) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10">
                <p className="text-muted-foreground">{t("laboratory.profile.not_linked")}</p>
                <Button asChild variant="outline" className="mt-4">
                    <Link href="/laboratory">{t("laboratory.profile.back")}</Link>
                </Button>
            </div>
        );
    }
    if (bootIssue != null) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10">
                <p className="text-muted-foreground">{t("laboratory.profile.error")}</p>
                <Button asChild variant="outline" className="mt-4">
                    <Link href="/laboratory">{t("laboratory.profile.back")}</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="bg-background py-10">
            <div className="mx-auto max-w-lg px-4 lg:px-8">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                            {t("laboratory.profile.title")}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t("laboratory.profile.subtitle")}</p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/laboratory">{t("laboratory.profile.back")}</Link>
                    </Button>
                </div>

                <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-email">
                            {t("doctor.profile.email")}
                        </label>
                        <Input id="lab-email" type="email" value={email} disabled className="bg-muted" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-name-en">
                            {t("laboratory.profile.name_en")}
                        </label>
                        <Input
                            id="lab-name-en"
                            value={nameEn}
                            onChange={(ev) => setNameEn(ev.target.value)}
                            autoComplete="organization"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-name-ar">
                            {t("laboratory.profile.name_ar")}
                        </label>
                        <Input
                            id="lab-name-ar"
                            value={nameAr}
                            onChange={(ev) => setNameAr(ev.target.value)}
                            dir="rtl"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-category">
                            {t("laboratory.profile.category")}
                        </label>
                        <select
                            id="lab-category"
                            value={category}
                            onChange={(ev) => setCategory(ev.target.value)}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
                        >
                            <option value="analysis">{t("laboratories.tab.analysis")}</option>
                            <option value="imaging">{t("laboratories.tab.imaging")}</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-image">
                            {t("doctor.profile.image")}
                        </label>
                        <Input
                            id="lab-image"
                            value={image}
                            onChange={(ev) => setImage(ev.target.value)}
                            placeholder="/images/laboratories/lab-amal-complex.png"
                        />
                        <p className="text-xs text-muted-foreground">{t("doctor.profile.image_hint")}</p>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-address">
                            {t("laboratory.profile.address")}
                        </label>
                        <Input id="lab-address" value={address} onChange={(ev) => setAddress(ev.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-phone">
                            {t("laboratory.profile.phone")}
                        </label>
                        <Input id="lab-phone" value={phone} onChange={(ev) => setPhone(ev.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-hours">
                            {t("laboratory.profile.hours")}
                        </label>
                        <Input id="lab-hours" value={hours} onChange={(ev) => setHours(ev.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-staff">
                            {t("laboratory.profile.staff")}
                        </label>
                        <Input
                            id="lab-staff"
                            type="number"
                            min={0}
                            value={staff}
                            onChange={(ev) => setStaff(ev.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="lab-services">
                            {t("laboratory.profile.services")}
                        </label>
                        <Input
                            id="lab-services"
                            value={servicesText}
                            onChange={(ev) => setServicesText(ev.target.value)}
                            placeholder="clinical_chemistry, hematology, mri"
                        />
                        <p className="text-xs text-muted-foreground">{t("laboratory.profile.services_hint")}</p>
                    </div>
                    <div className="space-y-2 border-t border-border pt-4">
                        <p className="text-sm text-muted-foreground">{t("doctor.profile.optional_password")}</p>
                        <Input
                            type="password"
                            placeholder={t("doctor.profile.current_password")}
                            value={currentPassword}
                            onChange={(ev) => setCurrentPassword(ev.target.value)}
                            autoComplete="current-password"
                        />
                        <Input
                            type="password"
                            placeholder={t("doctor.profile.new_password")}
                            value={newPassword}
                            onChange={(ev) => setNewPassword(ev.target.value)}
                            autoComplete="new-password"
                        />
                    </div>
                    {error ? <p className="text-sm text-destructive">{error}</p> : null}
                    {success ? <p className="text-sm text-green-600 dark:text-green-400">{success}</p> : null}
                    <Button type="submit" disabled={saving}>
                        {saving ? t("doctor.profile.saving") : t("doctor.profile.save")}
                    </Button>
                </form>
            </div>
        </div>
    );
}
