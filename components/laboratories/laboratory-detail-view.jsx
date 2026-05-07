"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, MapPin, Phone, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { getLaboratoryDisplayName } from "@/lib/laboratory-utils";
import { getLaboratoryServiceLabel } from "@/lib/laboratory-services";

export function LaboratoryDetailView({ laboratory }) {
    const { t, language } = useLanguage();
    const displayName = getLaboratoryDisplayName(laboratory, language);
    return (
        <div className="bg-background py-10 lg:py-14">
            <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 lg:px-8">
                <Button asChild variant="ghost" className="w-fit">
                    <Link href="/laboratories">
                        <ArrowLeft className="h-4 w-4" />
                        {t("details.laboratory.back")}
                    </Link>
                </Button>
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                    <div className="grid gap-0 md:grid-cols-[360px_1fr]">
                        <div className="relative aspect-[16/10] md:aspect-auto">
                            <Image
                                src={laboratory.image}
                                alt={displayName}
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div className="p-6 lg:p-8">
                            <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold text-foreground">
                                {displayName}
                            </h1>
                            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="h-4 w-4" />
                                    {laboratory.address}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Clock className="h-4 w-4" />
                                    {laboratory.hours}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Users className="h-4 w-4" />
                                    {laboratory.staff} {t("laboratories.card.staff")}
                                </span>
                            </div>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {(laboratory.services ?? []).map((slug) => (
                                    <Badge key={slug} variant="secondary">
                                        {getLaboratoryServiceLabel(slug, t)}
                                    </Badge>
                                ))}
                            </div>
                            <div className="mt-6">
                                <div className="flex flex-wrap gap-3">
                                    <Button asChild variant="outline">
                                        <Link href={`/patient?targetType=laboratory&targetId=${laboratory.id}`}>
                                            {t("doctors.card.book_now")}
                                        </Link>
                                    </Button>
                                    <Button asChild>
                                        <a href={`tel:${laboratory.phone}`}>
                                            <Phone className="h-4 w-4" />
                                            {laboratory.phone}
                                        </a>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
