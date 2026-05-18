"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lightbulb, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "@/components/language-provider";

export function HealthInsights({ embedded = false }) {
    const { t, language } = useLanguage();
    const [history, setHistory] = useState([]);
    const [latest, setLatest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");
    const textDir = language === "ar" ? "rtl" : "ltr";

    const categoryLabel = (category) => {
        if (!category)
            return null;
        const key = `ai.insight_category.${String(category).toLowerCase()}`;
        const translated = t(key);
        return translated !== key ? translated : category;
    };

    const loadHistory = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/recommendations?language=${encodeURIComponent(language)}`);
            if (response.status === 401 || response.status === 403) {
                setError(t("ai.login_required"));
                return;
            }
            if (response.ok) {
                const rows = await response.json();
                setHistory(rows);
                if (rows[0]) {
                    setLatest({
                        summary: rows[0].summary,
                        data: rows[0].recommendationsJson,
                    });
                }
            }
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, [t, language]);

    const generate = async () => {
        setGenerating(true);
        setError("");
        try {
            const response = await fetch("/api/recommendations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ language }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? t("ai.insights_error"));
                return;
            }
            setLatest({ summary: data.summary, data: data.recommendations });
            await loadHistory();
        }
        catch {
            setError(t("ai.insights_error"));
        }
        finally {
            setGenerating(false);
        }
    };

    const insights = latest?.data?.insights ?? [];

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-8">
            <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                            {t("ai.insights_title")}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t("ai.insights_subtitle")}</p>
                    </div>
                    <Button onClick={generate} disabled={generating || error === t("ai.login_required")}>
                        {generating ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {t("ai.generating")}
                            </>
                        ) : (
                            t("ai.generate_insights")
                        )}
                    </Button>
                </div>

                {!embedded ? (
                    <Alert className="mt-4">
                        <AlertDescription className="text-xs" dir={textDir}>
                            {t("ai.disclaimer")}
                        </AlertDescription>
                    </Alert>
                ) : null}

                {error ? (
                    <p className="mt-3 text-sm text-destructive">
                        {error}
                        {error === t("ai.login_required") ? (
                            <>
                                {" "}
                                <Link href="/login" className="underline">
                                    {t("common.go_login")}
                                </Link>
                            </>
                        ) : null}
                    </p>
                ) : null}
            </div>

            {loading ? (
                <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
            ) : latest ? (
                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("ai.latest_insights")}</h2>
                    <p className="mt-2 text-sm text-foreground" dir={textDir}>
                        {latest.summary}
                    </p>
                    {latest.data?.disclaimer ? (
                        <p className="mt-2 text-xs text-muted-foreground" dir={textDir}>
                            {latest.data.disclaimer}
                        </p>
                    ) : null}
                    <ul className="mt-4 grid gap-3 md:grid-cols-2">
                        {insights.map((item, index) => (
                            <li
                                key={index}
                                className="rounded-lg border border-border bg-background/50 p-4 text-sm"
                                dir={textDir}
                            >
                                <div className="mb-2 flex flex-wrap items-center gap-2 text-primary">
                                    <Lightbulb className="h-4 w-4 shrink-0" />
                                    <span className="font-medium">{item.title}</span>
                                    {item.category ? (
                                        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
                                            {categoryLabel(item.category)}
                                        </span>
                                    ) : null}
                                </div>
                                <p className="text-muted-foreground">{item.detail}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <p className="text-sm text-muted-foreground">{t("ai.no_insights")}</p>
            )}

            {history.length > 0 ? (
                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("ai.insights_history")}</h2>
                    <ul className="mt-4 space-y-2">
                        {history.map((item) => (
                            <li
                                key={item.id}
                                className="rounded-lg border border-border px-3 py-2 text-sm"
                            >
                                <p className="font-medium" dir={textDir}>
                                    {item.summary}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {new Date(item.createdAt).toLocaleString(
                                        language === "ar" ? "ar" : "en-US",
                                    )}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}
