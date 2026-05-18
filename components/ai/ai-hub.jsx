"use client";

import Link from "next/link";
import { Bot, FileUp, Lightbulb, Sparkles, Stethoscope, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { AI_TOOLS } from "@/lib/ai-registry";

const ICON_MAP = {
    Bot,
    FileUp,
    Lightbulb,
    Stethoscope,
    Sparkles,
};

export function AiHub() {
    const { t } = useLanguage();

    return (
        <div className="space-y-6">
            <p className="text-sm text-muted-foreground">{t("ai.hub.intro")}</p>
            <div className="grid gap-4 sm:grid-cols-2">
                {AI_TOOLS.map((tool) => {
                    const Icon = ICON_MAP[tool.icon] ?? Sparkles;
                    return (
                        <Link
                            key={tool.id}
                            href={tool.href}
                            className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-primary/5"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-foreground">
                                    {t(tool.labelKey)}
                                </h2>
                            </div>
                            <p className="mt-3 flex-1 text-sm text-muted-foreground">{t(tool.descKey)}</p>
                            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                                {t("ai.hub.open_tool")}
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

