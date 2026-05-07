/**
 * Demo logins use negative user ids with no `provider_profiles` row.
 * Map email → entity id (doctors.id / clinics.id / hospitals.id) for booking queries.
 */
const MAP = {
    "doctor@medcare.com": { doctor: 1 },
    "clinic@medcare.com": { clinic: 1 },
    "hospital@medcare.com": { hospital: 1 },
    "laboratory@medcare.com": { laboratory: 1 },
};
export function getFallbackProviderEntityId(email, role) {
    if (!email || !role)
        return null;
    const key = email.trim().toLowerCase();
    const entry = MAP[key];
    if (!entry)
        return null;
    return entry[role] ?? null;
}
