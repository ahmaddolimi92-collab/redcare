"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Bot,
    FileUp,
    Lightbulb,
    Sparkles,
    Stethoscope,
    AlertTriangle,
    LayoutGrid,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "@/components/language-provider";
import {
    AI_SYSTEM_HREF,
    AI_TOOLS,
    getAiToolByPath,
} from "@/lib/ai-registry";
import { cn } from "@/lib/utils";

const ICON_MAP = {
    Bot,
    FileUp,
    Lightbulb,
    Stethoscope,
    Sparkles,
    LayoutGrid,
};

export function AiSystemShell({ children, activeToolId = null, showHubLink = true }) {
    const pathname = usePathname();
    const { t, language } = useLanguage();
    const textDir = language === "ar" ? "rtl" : "ltr";
    const active =
        activeToolId ?? getAiToolByPath(pathname)?.id ?? (pathname === AI_SYSTEM_HREF ? "hub" : null);

    return (
        <div className="bg-background py-8">
            <div className="mx-auto max-w-7xl px-4 lg:px-8">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-primary">
                            <Sparkles className="h-7 w-7" />
                            <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground md:text-3xl">
                                {t("ai.system_title")}
                            </h1>
                        </div>
                        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("ai.system_subtitle")}</p>
                    </div>
                    {showHubLink && active !== "hub" ? (
                        <Link
                            href={AI_SYSTEM_HREF}
                            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
                        >
                            <LayoutGrid className="h-4 w-4" />
                            {t("ai.system_all_tools")}
                        </Link>
                    ) : null}
                </div>

                <Alert className="mb-6 border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-xs" dir={textDir}>
                        {t("ai.system_disclaimer")}
                    </AlertDescription>
                </Alert>

                <nav
                    className="mb-8 flex gap-2 overflow-x-auto pb-1"
                    aria-label={t("ai.system_nav_label")}
                >
                    <Link
                        href={AI_SYSTEM_HREF}
                        className={cn(
                            "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                            active === "hub"
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground",
                        )}
                    >
                        <LayoutGrid className="h-4 w-4" />
                        {t("ai.system_hub")}
                    </Link>
                    {AI_TOOLS.map((tool) => {
                        const Icon = ICON_MAP[tool.icon] ?? Sparkles;
                        const isActive = active === tool.id;
                        return (
                            <Link
                                key={tool.id}
                                href={tool.href}
                                className={cn(
                                    "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                                    isActive
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground",
                                )}
                            >
                                <Icon className="h-4 w-4" />
                                {t(tool.labelKey)}
                            </Link>
                        );
                    })}
                </nav>

                {children}
            </div>
        </div>
    );
}

