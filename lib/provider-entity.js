import { db } from "@/lib/db";
import { getFallbackProviderEntityId } from "@/lib/fallback-provider-entity";
import { findOfflineUserById } from "@/lib/offline-auth-store";
/** Resolves `entity_id` (doctors.id / clinics.id / hospitals.id) for the logged-in provider user. */
export async function resolveProviderEntity(user) {
    const role = user.role;
    if (!["doctor", "clinic", "hospital", "laboratory"].includes(role)) {
        return null;
    }
    if (typeof user.id === "number" && user.id < 0) {
        const off = await findOfflineUserById(user.id);
        if (off?.providerEntityId != null && off.providerRole === role) {
            return { entityId: off.providerEntityId, role };
        }
    }
    let entityId = null;
    try {
        const [rows] = await db.query(`SELECT entity_id AS entityId
     FROM provider_profiles
     WHERE user_id = ? AND role_type = ?
     LIMIT 1`, [user.id, role]);
        if (rows[0]?.entityId != null)
            entityId = rows[0].entityId;
    }
    catch {
        // ignore
    }
    if (entityId == null) {
        const mapped = getFallbackProviderEntityId(user.email, role);
        if (mapped != null)
            entityId = mapped;
    }
    if (entityId == null)
        return null;
    return { entityId, role };
}
