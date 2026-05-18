"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Languages, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { AI_SYSTEM_HREF, isAiSystemPath } from "@/lib/ai-registry";

const navLinks = [
    { href: "/", labelKey: "nav.home" },
    { href: "/doctors", labelKey: "nav.doctors" },
    { href: "/clinics", labelKey: "nav.clinics" },
    { href: "/laboratories", labelKey: "nav.laboratories" },
    { href: "/hospitals", labelKey: "nav.hospitals" },
    { href: "/insurance", labelKey: "nav.insurance" },
];

function getProfileHrefByRole(role) {
    if (role === "doctor") return "/doctor/profile";
    if (role === "patient") return "/patient";
    if (role === "clinic") return "/clinic";
    if (role === "hospital") return "/hospital";
    if (role === "laboratory") return "/laboratory";
    if (role === "manager") return "/manager";
    return "/login";
}

export function Navbar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [user, setUser] = useState(null);
    const { t, toggleLanguage } = useLanguage();

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const response = await fetch("/api/auth/me", { cache: "no-store" });
                if (!response.ok) {
                    if (!cancelled) setUser(null);
                    return;
                }
                const data = await response.json();
                if (!cancelled) setUser(data.user ?? null);
            }
            catch {
                if (!cancelled) setUser(null);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [pathname]);

    const profileHref = useMemo(() => getProfileHrefByRole(user?.role), [user]);

    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        setUser(null);
        setMobileOpen(false);
        window.location.href = "/login";
    }

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5 text-primary-foreground"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 2v20M2 12h20" />
                        </svg>
                    </div>
                    <span className="font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight text-foreground">
                        MedCare
                    </span>
                </Link>

                <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                "rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
                                pathname === link.href
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                            )}
                        >
                            {t(link.labelKey)}
                        </Link>
                    ))}
                    <Link
                        href={AI_SYSTEM_HREF}
                        className={cn(
                            "rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
                            isAiSystemPath(pathname)
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                        )}
                    >
                        {t("nav.ai_center")}
                    </Link>
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    <Button type="button" size="sm" variant="outline" onClick={toggleLanguage}>
                        <Languages className="h-4 w-4" />
                        {t("nav.lang")}
                    </Button>

                    {user ? (
                        <>
                            <Button size="sm" variant="secondary" asChild>
                                <Link href={profileHref}>{t("nav.profile")}</Link>
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleLogout}>
                                {t("common.logout")}
                            </Button>
                        </>
                    ) : (
                        <Button size="sm" asChild>
                            <Link href="/login">{t("nav.login")}</Link>
                        </Button>
                    )}
                </div>

                <button
                    className="flex h-9 w-9 items-center justify-center rounded-md text-foreground md:hidden"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label={mobileOpen ? "Close menu" : "Open menu"}
                >
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {mobileOpen && (
                <nav className="border-t border-border bg-card px-4 pb-4 pt-2 md:hidden" aria-label="Mobile navigation">
                    <div className="flex flex-col gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className={cn(
                                    "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                                    pathname === link.href
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                                )}
                            >
                                {t(link.labelKey)}
                            </Link>
                        ))}
                        <Link
                            href={AI_SYSTEM_HREF}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                                "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                                isAiSystemPath(pathname)
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                            )}
                        >
                            {t("nav.ai_center")}
                        </Link>
                    </div>

                    <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                        <Button type="button" size="sm" variant="outline" className="w-full" onClick={toggleLanguage}>
                            <Languages className="h-4 w-4" />
                            {t("nav.lang")}
                        </Button>

                        {user ? (
                            <>
                                <Button size="sm" className="w-full" variant="secondary" asChild>
                                    <Link href={profileHref} onClick={() => setMobileOpen(false)}>
                                        {t("nav.profile")}
                                    </Link>
                                </Button>
                                <Button size="sm" className="w-full" variant="outline" onClick={handleLogout}>
                                    {t("common.logout")}
                                </Button>
                            </>
                        ) : (
                            <Button size="sm" className="w-full" asChild>
                                <Link href="/login" onClick={() => setMobileOpen(false)}>
                                    {t("nav.login")}
                                </Link>
                            </Button>
                        )}
                    </div>
                </nav>
            )}
        </header>
    );
}
