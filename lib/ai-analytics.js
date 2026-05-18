import { db } from "@/lib/db";

export async function logAiUsage(userId, feature) {
    try {
        await db.query(`INSERT INTO ai_usage_events (user_id, feature) VALUES (?, ?)`, [
            userId ?? null,
            feature,
        ]);
    }
    catch {
        // Analytics must never break primary flows.
    }
}
