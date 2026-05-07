"use client";

import { useLanguage } from "@/components/language-provider";

export function LaboratoriesPageHeader() {
    const { t } = useLanguage();
    return (
        <section className="border-b border-border bg-card py-12 lg:py-16">
            <div className="mx-auto max-w-7xl px-4 lg:px-8">
                <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-primary">
                    {t("laboratories.page.badge")}
                </span>
                <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                    {t("laboratories.page.title")}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
                    {t("laboratories.page.description")}
                </p>
            </div>
        </section>
    );
}
