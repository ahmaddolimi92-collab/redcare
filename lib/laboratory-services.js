/** Map legacy English labels (e.g. from DB) to stable slug keys used in i18n. */
const SERVICE_EN_TO_SLUG = {
    "Clinical Chemistry": "clinical_chemistry",
    Hematology: "hematology",
    Microbiology: "microbiology",
    Histopathology: "histopathology",
    Cytology: "cytology",
    Immunology: "immunology",
    "Point-of-Care Testing": "point_of_care_testing",
    "Blood Sugar": "blood_sugar",
    "Lipid Panel": "lipid_panel",
    MRI: "mri",
    "CT Scan": "ct_scan",
    "Contrast Studies": "contrast_studies",
    Mammography: "mammography",
    Ultrasound: "ultrasound",
    DEXA: "dexa",
    Fluoroscopy: "fluoroscopy",
    Angiography: "angiography",
    "Image-Guided Procedures": "image_guided_procedures",
};

function slugifyUnknown(label) {
    return String(label)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "") || "service";
}

/**
 * @param {unknown} entry string from DB, or { en }, or slug string
 * @returns {string}
 */
export function normalizeServiceSlug(entry) {
    if (entry == null) return "";
    if (typeof entry === "string") {
        const mapped = SERVICE_EN_TO_SLUG[entry];
        if (mapped) return mapped;
        if (/^[a-z][a-z0-9_]*$/.test(entry)) return entry;
        return slugifyUnknown(entry);
    }
    if (typeof entry === "object" && entry.en) {
        const mapped = SERVICE_EN_TO_SLUG[entry.en];
        if (mapped) return mapped;
        return slugifyUnknown(entry.en);
    }
    return slugifyUnknown(String(entry));
}

/** @param {unknown[]} services */
export function normalizeServicesArray(services) {
    if (!Array.isArray(services)) return [];
    return services.map(normalizeServiceSlug).filter(Boolean);
}

export function getLaboratoryServiceLabel(slug, t) {
    const key = `laboratories.svc.${slug}`;
    const label = t(key);
    if (label !== key) return label;
    return String(slug).replace(/_/g, " ");
}
