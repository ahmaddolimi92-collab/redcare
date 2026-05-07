"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { getLaboratoryDisplayName } from "@/lib/laboratory-utils";
import { getLaboratoryServiceLabel } from "@/lib/laboratory-services";

export function LaboratoryCard({ laboratory }) {
    const { t, language } = useLanguage();
    const displayName = getLaboratoryDisplayName(laboratory, language);
    return (
        <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-primary/30 hover:shadow-md md:flex-row">
            <div className="relative aspect-video w-full overflow-hidden md:aspect-auto md:w-72 lg:w-80">
                <Image
                    src={laboratory.image}
                    alt={displayName}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 320px"
                />
            </div>
            <div className="flex flex-1 flex-col p-5 md:p-6">
                <Link
                    href={`/laboratories/${laboratory.id}`}
                    className="transition-colors hover:text-primary"
                >
                    <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-foreground">
                        {displayName}
                    </h3>
                </Link>
                <div className="mt-2 flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {laboratory.address}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        {laboratory.hours}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 shrink-0" />
                        {laboratory.staff} {t("laboratories.card.staff")}
                    </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {(laboratory.services ?? []).map((slug) => (
                        <Badge key={slug} variant="secondary" className="text-xs">
                            {getLaboratoryServiceLabel(slug, t)}
                        </Badge>
                    ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Button asChild size="sm" variant="outline">
                        <Link href={`/patient?targetType=laboratory&targetId=${laboratory.id}`}>{t("doctors.card.book_now")}</Link>
                    </Button>
                    <Button asChild size="sm">
                        <Link href={`/laboratories/${laboratory.id}`}>{t("clinics.card.view_details")}</Link>
                    </Button>
                    <a
                        href={`tel:${laboratory.phone}`}
                        className="text-sm font-medium text-primary transition-colors hover:text-primary/80"
                    >
                        {laboratory.phone}
                    </a>
                </div>
            </div>
        </div>
    );
}
