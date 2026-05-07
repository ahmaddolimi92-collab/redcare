"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LaboratoryCard } from "./laboratory-card";
import { useLanguage } from "@/components/language-provider";
import { laboratoryMatchesSearch } from "@/lib/laboratory-utils";
import { getLaboratoryServiceLabel } from "@/lib/laboratory-services";

function LaboratoryTabContent({ category, items, search, setSearch, service, setService, emptyTitle }) {
    const { t } = useLanguage();
    const allServices = useMemo(() => {
        const slugs = Array.from(new Set(items.flatMap((lab) => lab.services ?? []))).filter(Boolean);
        return slugs.sort((a, b) =>
            getLaboratoryServiceLabel(a, t).localeCompare(getLaboratoryServiceLabel(b, t), undefined, {
                sensitivity: "base",
            }),
        );
    }, [items, t]);
    const filtered = useMemo(() => {
        return items.filter((lab) => {
            const matchesSearch = laboratoryMatchesSearch(lab, search, (slug) =>
                getLaboratoryServiceLabel(slug, t),
            );
            const matchesService = service === "all" || (lab.services ?? []).includes(service);
            return matchesSearch && matchesService;
        });
    }, [items, search, service, t]);

    const searchPlaceholder =
        category === "analysis"
            ? t("laboratories.filter.placeholder_analysis")
            : t("laboratories.filter.placeholder_imaging");
    const serviceTypeLabel =
        category === "analysis"
            ? t("laboratories.filter.service_type_analysis")
            : t("laboratories.filter.service_type_imaging");
    const allTypesLabel =
        category === "analysis"
            ? t("laboratories.filter.all_analysis")
            : t("laboratories.filter.all_imaging");

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex flex-1 flex-col gap-2">
                    <label htmlFor={`lab-search-${category}`} className="text-sm font-medium text-foreground">
                        {t("laboratories.filter.search_label")}
                    </label>
                    <div className="relative">
                        <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            id={`lab-search-${category}`}
                            placeholder={searchPlaceholder}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="ps-9"
                            autoComplete="off"
                        />
                    </div>
                </div>
                <div className="flex w-full flex-col gap-2 sm:w-56">
                    <span className="text-sm font-medium text-foreground">{serviceTypeLabel}</span>
                    <Select value={service} onValueChange={setService}>
                        <SelectTrigger className="w-full" aria-label={serviceTypeLabel}>
                            <SelectValue placeholder={allTypesLabel} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{allTypesLabel}</SelectItem>
                            {allServices.map((slug) => (
                                <SelectItem key={slug} value={slug}>
                                    {getLaboratoryServiceLabel(slug, t)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16 text-center">
                    <p className="text-lg font-semibold text-foreground">{emptyTitle}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{t("common.try_adjusting")}</p>
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {filtered.map((lab) => (
                        <LaboratoryCard key={lab.id} laboratory={lab} />
                    ))}
                </div>
            )}
        </div>
    );
}

export function LaboratoriesList({ laboratories }) {
    const { t } = useLanguage();
    const [liveLabs, setLiveLabs] = useState(laboratories);
    const [searchAnalysis, setSearchAnalysis] = useState("");
    const [serviceAnalysis, setServiceAnalysis] = useState("all");
    const [searchImaging, setSearchImaging] = useState("");
    const [serviceImaging, setServiceImaging] = useState("all");

    useEffect(() => {
        let mounted = true;
        const refresh = async () => {
            try {
                const response = await fetch("/api/laboratories", { cache: "no-store" });
                if (!response.ok) return;
                const data = await response.json();
                if (!mounted || !Array.isArray(data) || data.length === 0) return;
                setLiveLabs(data);
            }
            catch {
                // Keep current list if API is unavailable.
            }
        };
        void refresh();
        const intervalId = window.setInterval(() => void refresh(), 6000);
        const onFocus = () => void refresh();
        window.addEventListener("focus", onFocus);
        return () => {
            mounted = false;
            window.clearInterval(intervalId);
            window.removeEventListener("focus", onFocus);
        };
    }, []);

    const analysisLabs = useMemo(
        () => liveLabs.filter((l) => l.category === "analysis"),
        [liveLabs],
    );
    const imagingLabs = useMemo(
        () => liveLabs.filter((l) => l.category === "imaging"),
        [liveLabs],
    );

    return (
        <Tabs defaultValue="analysis" className="w-full">
            <TabsList className="mb-8 grid h-auto w-full gap-2 rounded-xl bg-muted/40 p-1 sm:mb-10 sm:inline-flex sm:h-11 sm:w-auto">
                <TabsTrigger value="analysis" className="flex-1 gap-1.5 px-4 py-2.5 sm:flex-initial sm:py-1.5">
                    {t("laboratories.tab.analysis")}
                    <span className="ms-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {analysisLabs.length}
                    </span>
                </TabsTrigger>
                <TabsTrigger value="imaging" className="flex-1 gap-1.5 px-4 py-2.5 sm:flex-initial sm:py-1.5">
                    {t("laboratories.tab.imaging")}
                    <span className="ms-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        {imagingLabs.length}
                    </span>
                </TabsTrigger>
            </TabsList>
            <TabsContent value="analysis">
                <LaboratoryTabContent
                    category="analysis"
                    items={analysisLabs}
                    search={searchAnalysis}
                    setSearch={setSearchAnalysis}
                    service={serviceAnalysis}
                    setService={setServiceAnalysis}
                    emptyTitle={t("laboratories.empty.analysis")}
                />
            </TabsContent>
            <TabsContent value="imaging">
                <LaboratoryTabContent
                    category="imaging"
                    items={imagingLabs}
                    search={searchImaging}
                    setSearch={setSearchImaging}
                    service={serviceImaging}
                    setService={setServiceImaging}
                    emptyTitle={t("laboratories.empty.imaging")}
                />
            </TabsContent>
        </Tabs>
    );
}
