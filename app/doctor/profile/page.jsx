"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";

export default function DoctorProfilePage() {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [bootIssue, setBootIssue] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [email, setEmail] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [image, setImage] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            setError("");
            try {
                const res = await fetch("/api/doctor/profile");
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    if (!cancelled)
                        setBootIssue(res.status);
                    return;
                }
                if (!cancelled) {
                    setBootIssue(null);
                    setEmail(data.email ?? "");
                    setDisplayName(data.displayName ?? data.fullName ?? "");
                    setImage(data.image ?? "");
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
    }, [t]);

    async function onSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);
        try {
            const body = {
                displayName: displayName.trim() || undefined,
                image: image.trim() || undefined,
                currentPassword: currentPassword || undefined,
                newPassword: newPassword || undefined,
            };
            const res = await fetch("/api/doctor/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message ?? t("doctor.profile.error"));
                return;
            }
            setSuccess(t("doctor.profile.success"));
            if (data.fullName) setDisplayName(data.fullName);
            setCurrentPassword("");
            setNewPassword("");
        }
        catch {
            setError(t("doctor.profile.error"));
        }
        finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10 text-muted-foreground">
                {t("common.loading")}
            </div>
        );
    }

    if (bootIssue === 401) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10">
                <p className="text-muted-foreground">{t("doctor.profile.load_unauthorized")}</p>
                <Button asChild className="mt-4">
                    <Link href="/login">{t("common.go_login")}</Link>
                </Button>
            </div>
        );
    }
    if (bootIssue === 404) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10">
                <p className="text-muted-foreground">{t("doctor.profile.not_linked")}</p>
                <Button asChild variant="outline" className="mt-4">
                    <Link href="/doctor">{t("doctor.profile.back")}</Link>
                </Button>
            </div>
        );
    }
    if (bootIssue != null) {
        return (
            <div className="mx-auto max-w-lg px-4 py-10">
                <p className="text-muted-foreground">{t("doctor.profile.error")}</p>
                <Button asChild variant="outline" className="mt-4">
                    <Link href="/doctor">{t("doctor.profile.back")}</Link>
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
                            {t("doctor.profile.title")}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t("doctor.profile.subtitle")}</p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/doctor">{t("doctor.profile.back")}</Link>
                    </Button>
                </div>

                <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="profile-email">
                            {t("doctor.profile.email")}
                        </label>
                        <Input id="profile-email" type="email" value={email} disabled className="bg-muted" />
                        <p className="text-xs text-muted-foreground">{t("doctor.profile.email_readonly")}</p>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="profile-name">
                            {t("doctor.profile.display_name")}
                        </label>
                        <Input
                            id="profile-name"
                            value={displayName}
                            onChange={(ev) => setDisplayName(ev.target.value)}
                            autoComplete="name"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground" htmlFor="profile-image">
                            {t("doctor.profile.image")}
                        </label>
                        <Input
                            id="profile-image"
                            value={image}
                            onChange={(ev) => setImage(ev.target.value)}
                            placeholder="/images/doctor-1.jpg"
                            autoComplete="off"
                        />
                        <p className="text-xs text-muted-foreground">{t("doctor.profile.image_hint")}</p>
                    </div>
                    <div className="space-y-2 border-t border-border pt-4">
                        <p className="text-sm text-muted-foreground">{t("doctor.profile.optional_password")}</p>
                        <label className="text-sm font-medium text-foreground" htmlFor="profile-current-pw">
                            {t("doctor.profile.current_password")}
                        </label>
                        <Input
                            id="profile-current-pw"
                            type="password"
                            value={currentPassword}
                            onChange={(ev) => setCurrentPassword(ev.target.value)}
                            autoComplete="current-password"
                        />
                        <label className="text-sm font-medium text-foreground" htmlFor="profile-new-pw">
                            {t("doctor.profile.new_password")}
                        </label>
                        <Input
                            id="profile-new-pw"
                            type="password"
                            value={newPassword}
                            onChange={(ev) => setNewPassword(ev.target.value)}
                            autoComplete="new-password"
                        />
                    </div>
                    {error ? <p className="text-sm text-destructive">{error}</p> : null}
                    {success ? <p className="text-sm text-green-600 dark:text-green-400">{success}</p> : null}
                    <Button type="submit" className="w-full sm:w-auto" disabled={saving}>
                        {saving ? t("doctor.profile.saving") : t("doctor.profile.save")}
                    </Button>
                </form>
            </div>
        </div>
    );
}
