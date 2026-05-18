"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Stethoscope, AlertTriangle, FlaskConical, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

export function SymptomChecker({ embedded = false }) {
    const { t, language } = useLanguage();
    const textDir = language === "ar" ? "rtl" : "ltr";
    const [symptoms, setSymptoms] = useState("");
    const [result, setResult] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [error, setError] = useState("");

    const loadHistory = async () => {
        setLoadingHistory(true);
        try {
            const response = await fetch(`/api/symptom-checker?language=${encodeURIComponent(language)}`);
            if (response.status === 401 || response.status === 403) {
                setError(t("symptom.login_required"));
                return;
            }
            if (response.ok) {
                setHistory(await response.json());
            }
        }
        finally {
            setLoadingHistory(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, [language]);

    const analyze = async (event) => {
        event.preventDefault();
        if (!symptoms.trim()) {
            setError(t("symptom.need_input"));
            return;
        }
        setLoading(true);
        setError("");
        setResult(null);
        try {
            const response = await fetch("/api/symptom-checker", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ symptoms: symptoms.trim(), language }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? t("symptom.error"));
                return;
            }
            setResult(data);
            await loadHistory();
        }
        catch {
            setError(t("symptom.error"));
        }
        finally {
            setLoading(false);
        }
    };

    const analysis = result?.result;
    const likelihoodLabel = (level) => {
        const key = `symptom.likelihood.${level}`;
        const label = t(key);
        return label !== key ? label : level;
    };
    const urgencyLabel = (level) => {
        const key = `symptom.urgency.${level}`;
        const label = t(key);
        return label !== key ? label : level;
    };

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-8">
            <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2 text-primary">
                    <Stethoscope className="h-6 w-6" />
                    <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">
                        {t("symptom.title")}
                    </h1>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{t("symptom.subtitle")}</p>

                {!embedded ? (
                    <Alert className="mt-4 border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription className="text-xs" dir={textDir}>
                            {t("symptom.disclaimer")}
                        </AlertDescription>
                    </Alert>
                ) : null}

                {error ? (
                    <p className="mt-3 text-sm text-destructive">
                        {error}
                        {error === t("symptom.login_required") ? (
                            <>
                                {" "}
                                <Link href="/login" className="underline">
                                    {t("common.go_login")}
                                </Link>
                            </>
                        ) : null}
                    </p>
                ) : null}

                <form onSubmit={analyze} className="mt-6 space-y-4">
                    <Textarea
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        placeholder={t("symptom.placeholder")}
                        rows={4}
                        dir={textDir}
                        maxLength={2000}
                    />
                    <p className="text-xs text-muted-foreground">{t("symptom.example")}</p>
                    <Button type="submit" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {t("symptom.analyzing")}
                            </>
                        ) : (
                            t("symptom.analyze")
                        )}
                    </Button>
                </form>
            </div>

            {result && analysis ? (
                <div className="rounded-xl border border-border bg-card p-5" dir={textDir}>
                    <h2 className="text-lg font-semibold text-foreground">{t("symptom.result_title")}</h2>
                    <p className="mt-2 text-sm text-foreground">{result.summary}</p>

                    {analysis.possibleCauses?.length > 0 ? (
                        <div className="mt-5">
                            <h3 className="text-sm font-medium">{t("symptom.possibilities")}</h3>
                            <ul className="mt-2 space-y-3">
                                {analysis.possibleCauses.map((item, index) => (
                                    <li
                                        key={index}
                                        className="rounded-lg border border-border bg-background/50 p-3 text-sm"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-medium">{item.name}</span>
                                            {item.likelihood ? (
                                                <Badge
                                                    variant={
                                                        item.likelihood === "high"
                                                            ? "destructive"
                                                            : "secondary"
                                                    }
                                                >
                                                    {likelihoodLabel(item.likelihood)}
                                                </Badge>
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

                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                            <div className="flex items-center gap-2 text-primary">
                                <UserRound className="h-4 w-4" />
                                <h3 className="text-sm font-medium">{t("symptom.specialty")}</h3>
                            </div>
                            <p className="mt-2 text-sm">{analysis.suggestedSpecialty}</p>
                            <Button size="sm" className="mt-3" variant="outline" asChild>
                                <Link href="/doctors">{t("symptom.find_doctor")}</Link>
                            </Button>
                        </div>

                        <div className="rounded-lg border border-border p-4">
                            <div className="flex items-center gap-2">
                                <FlaskConical className="h-4 w-4 text-primary" />
                                <h3 className="text-sm font-medium">{t("symptom.labs")}</h3>
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {analysis.labTestsSuggested
                                    ? t("symptom.labs_yes")
                                    : t("symptom.labs_maybe")}
                            </p>
                            {analysis.recommendedTests?.length > 0 ? (
                                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                                    {analysis.recommendedTests.map((test, index) => (
                                        <li key={index}>{test}</li>
                                    ))}
                                </ul>
                            ) : null}
                            {analysis.labTestsSuggested ? (
                                <Button size="sm" className="mt-3" variant="outline" asChild>
                                    <Link href="/laboratories">{t("symptom.find_lab")}</Link>
                                </Button>
                            ) : null}
                        </div>
                    </div>

                    {analysis.urgency ? (
                        <p className="mt-4 text-sm">
                            <span className="font-medium">{t("symptom.urgency_label")}: </span>
                            <Badge
                                variant={
                                    analysis.urgency === "urgent" ? "destructive" : "secondary"
                                }
                            >
                                {urgencyLabel(analysis.urgency)}
                            </Badge>
                        </p>
                    ) : null}

                    {analysis.whenToSeekCare ? (
                        <p className="mt-2 text-sm text-muted-foreground">{analysis.whenToSeekCare}</p>
                    ) : null}
                </div>
            ) : null}

            {history.length > 0 ? (
                <div className="rounded-xl border border-border bg-card p-5">
                    <h2 className="text-lg font-semibold text-foreground">{t("symptom.history")}</h2>
                    <ul className="mt-4 space-y-2">
                        {history.map((item) => (
                            <li
                                key={item.id}
                                className="rounded-lg border border-border px-3 py-2 text-sm"
                                dir={textDir}
                            >
                                <p className="font-medium">{item.summary}</p>
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                    {item.symptomsText}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}

