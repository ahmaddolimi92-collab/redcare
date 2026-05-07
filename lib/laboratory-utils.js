import { normalizeServicesArray } from "@/lib/laboratory-services";

/** Normalize laboratory row from DB or API with bilingual names. */
export function normalizeLaboratory(row) {
    const nameEn = row.nameEn ?? row.name_en ?? row.name ?? "";
    const nameAr = row.nameAr ?? row.name_ar ?? row.name ?? "";
    const { name: _legacyName, name_en: _ne, name_ar: _na, services: rawServices, ...rest } = row;
    const services = normalizeServicesArray(rawServices);
    return {
        ...rest,
        nameEn,
        nameAr,
        name: nameEn,
        services,
    };
}

export function getLaboratoryDisplayName(lab, language) {
    const en = lab?.nameEn ?? lab?.name_en ?? lab?.name ?? "";
    const ar = lab?.nameAr ?? lab?.name_ar ?? lab?.name ?? "";
    return language === "ar" ? ar || en : en || ar;
}

/**
 * @param {(slug: string) => string} [serviceLabel] current-language label for service slug (for search)
 */
export function laboratoryMatchesSearch(lab, query, serviceLabel) {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const en = String(lab?.nameEn ?? lab?.name_en ?? lab?.name ?? "").toLowerCase();
    const ar = String(lab?.nameAr ?? lab?.name_ar ?? "").toLowerCase();
    const addr = String(lab?.address ?? "").toLowerCase();
    if (en.includes(q) || ar.includes(q) || addr.includes(q)) return true;
    if (serviceLabel && Array.isArray(lab?.services)) {
        for (const slug of lab.services) {
            const label = String(serviceLabel(slug) ?? "").toLowerCase();
            if (label.includes(q) || String(slug).toLowerCase().includes(q)) return true;
        }
    }
    return false;
}
