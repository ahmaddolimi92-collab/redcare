"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileUp, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";

export function LabAnalyzer({ embedded = false }) {
    const { t, language } = useLanguage();
    const [file, setFile] = useState(null);
    const [pastedText, setPastedText] = useState("");
    const [history, setHistory] = useState([]);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        (async () => {
            setLoadingHistory(true);
            try {
                const response = await fetch(`/api/lab-analysis?language=${encodeURIComponent(language)}`);
                if (response.status === 401 || response.status === 403) {
                    setError(t("ai.login_required"));
                    return;
                }
                if (response.ok) {
                    setHistory(await response.json());
                }
            }
            finally {
                setLoadingHistory(false);
            }
        })();
    }, [t, language]);

    const analyze = async (event) => {
        event.preventDefault();
        if (!file && !pastedText.trim()) {
            setError(t("ai.lab_need_input"));
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const formData = new FormData();
            if (file)
                formData.append("file", file);
            if (pastedText.trim())
                formData.append("text", pastedText.trim());
            formData.append("language", language);

            const response = await fetch("/api/lab-analysis", {
                method: "POST",
                body: formData,
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? t("ai.lab_error"));
                return;
            }
            setResult(data);
            const historyResponse = await fetch(
                `/api/lab-analysis?language=${encodeURIComponent(language)}`,
            );
            if (historyResponse.ok) {
                setHistory(await historyResponse.json());
            }
        }
        catch {
            setError(t("ai.lab_error"));
        }
        finally {
            setLoading(false);
        }
    };

    const analysis = result?.analysis;

    const statusLabel = (status) => {
        if (!status)
            return null;
        const key = `ai.lab_status.${String(status).toLowerCase()}`;
        const translated = t(key);
        return translated !== key ? translated : status;
    };

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-8">
            <div className="rounded-xl border border-border bg-card p-5">
                <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                    {t("ai.lab_title")}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">{t("ai.lab_subtitle")}</p>

                {!embedded ? (
                    <Alert className="mt-4 border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription className="text-xs">{t("ai.disclaimer")}</AlertDescription>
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

                <form onSubmit={analyze} className="mt-6 grid gap-4 md:grid-cols-2">
                    <div className="space-y-3">
                        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background/50 px-4 py-10 text-center text-sm text-muted-foreground hover:bg-secondary/50">
                            <FileUp className="h-8 w-8 text-primary" />
                            <span>{file ? file.name : t("ai.lab_upload")}</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain"
                                className="hidden"
                                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                            />
                        </label>
                        <p className="text-xs text-muted-foreground">{t("ai.lab_formats")}</p>
                    </div>
                    <div className="space-y-3">
                        <Textarea
                            placeholder={t("ai.lab_paste")}
                            value={pastedText}
                            onChange={(e) => setPastedText(e.target.value)}
                            rows={8}
                        />
                    </div>
                    <div className="md:col-span-2">
                        <Button type="submit" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {t("ai.analyzing")}
                                </>
                            ) : (
                                t("ai.lab_analyze")
                            )}
                        </Button>
                    </div>
                </form>
            </div>

            {result ? (
                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("ai.lab_result")}</h2>
                    <p className="mt-2 text-sm text-foreground" dir={language === "ar" ? "rtl" : "ltr"}>
                        {result.summary}
                    </p>
                    {analysis?.disclaimer ? (
                        <p className="mt-2 text-xs text-muted-foreground" dir={language === "ar" ? "rtl" : "ltr"}>
                            {analysis.disclaimer}
                        </p>
                    ) : null}

                    {analysis?.normalHighlights?.length > 0 ? (
                        <div className="mt-4">
                            <h3 className="text-sm font-medium text-foreground">{t("ai.normal_highlights")}</h3>
                            <ul
                                className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground"
                                dir={language === "ar" ? "rtl" : "ltr"}
                            >
                                {analysis.normalHighlights.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {analysis?.abnormalValues?.length > 0 ? (
                        <div className="mt-4">
                            <h3 className="text-sm font-medium text-foreground">{t("ai.abnormal_values")}</h3>
                            <ul className="mt-2 space-y-3">
                                {analysis.abnormalValues.map((item, index) => (
                                    <li
                                        key={`${item.name}-${index}`}
                                        className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
                                        dir={language === "ar" ? "rtl" : "ltr"}
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-medium">{item.name}</span>
                                            {item.value ? <span>{item.value}</span> : null}
                                            {item.status ? (
                                                <Badge variant="destructive">{statusLabel(item.status)}</Badge>
                                            ) : null}
                                        </div>
                                        {item.explanation ? (
                                            <p className="mt-1 text-muted-foreground">{item.explanation}</p>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {analysis?.followUpSuggestions?.length > 0 ? (
                        <div className="mt-4">
                            <h3 className="text-sm font-medium text-foreground">{t("ai.follow_up")}</h3>
                            <ul
                                className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground"
                                dir={language === "ar" ? "rtl" : "ltr"}
                            >
                                {analysis.followUpSuggestions.map((item, index) => (
                                    <li key={index}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                </div>
            ) : null}

            <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-lg font-semibold text-foreground">{t("ai.lab_history")}</h2>
                {loadingHistory ? (
                    <p className="mt-3 text-sm text-muted-foreground">{t("common.loading")}</p>
                ) : history.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">{t("ai.no_history")}</p>
                ) : (
                    <ul className="mt-4 space-y-2">
                        {history.map((item) => (
                            <li
                                key={item.id}
                                className="rounded-lg border border-border bg-background/50 px-3 py-2 text-sm"
                            >
                                <p
                                    className="font-medium text-foreground"
                                    dir={language === "ar" ? "rtl" : "ltr"}
                                >
                                    {item.summary}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {item.fileName ? `${item.fileName} · ` : ""}
                                    {new Date(item.createdAt).toLocaleString(
                                        language === "ar" ? "ar" : "en-US",
                                    )}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
