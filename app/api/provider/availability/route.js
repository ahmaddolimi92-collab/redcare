import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
export async function GET() {
    const user = await getCurrentUser();
    if (!user || !["doctor", "clinic", "hospital", "laboratory"].includes(user.role)) {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const role = user.role;
    try {
        const [providerRows] = await db.query(`SELECT entity_id AS entityId
       FROM provider_profiles
       WHERE user_id = ? AND role_type = ?
       LIMIT 1`, [user.id, role]);
        const provider = providerRows[0];
        if (!provider)
            return NextResponse.json({ availability: [] });
        const [rows] = await db.query(`SELECT id, day_of_week AS dayOfWeek, start_time AS startTime, end_time AS endTime, is_active AS isActive
       FROM provider_availability
       WHERE target_type = ? AND target_id = ?
       ORDER BY day_of_week ASC, start_time ASC`, [role, provider.entityId]);
        return NextResponse.json({
            availability: rows.map((row) => ({ ...row, isActive: Boolean(row.isActive) })),
        });
    }
    catch (error) {
        console.error("Failed to fetch provider availability:", error);
        return NextResponse.json({ availability: [], offlineMode: true });
    }
}
export async function PUT(request) {
    const user = await getCurrentUser();
    if (!user || !["doctor", "clinic", "hospital", "laboratory"].includes(user.role)) {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const role = user.role;
    const body = (await request.json());
    const availability = body.availability ?? [];
    for (const item of availability) {
        if (!Number.isInteger(item.dayOfWeek) || item.dayOfWeek < 0 || item.dayOfWeek > 6) {
            return NextResponse.json({ message: "dayOfWeek must be between 0 and 6." }, { status: 400 });
        }
        if (!item.startTime || !item.endTime) {
            return NextResponse.json({ message: "startTime and endTime are required." }, { status: 400 });
        }
    }
    try {
        const [providerRows] = await db.query(`SELECT entity_id AS entityId
       FROM provider_profiles
       WHERE user_id = ? AND role_type = ?
       LIMIT 1`, [user.id, role]);
        const provider = providerRows[0];
        if (!provider)
            return NextResponse.json({ message: "Provider profile not found." }, { status: 404 });
        await db.query(`DELETE FROM provider_availability
       WHERE target_type = ? AND target_id = ?`, [role, provider.entityId]);
        for (const item of availability) {
            await db.query(`INSERT INTO provider_availability (target_type, target_id, day_of_week, start_time, end_time, is_active)
         VALUES (?, ?, ?, ?, ?, ?)`, [role, provider.entityId, item.dayOfWeek, item.startTime, item.endTime, item.isActive ?? true]);
        }
        return NextResponse.json({ success: true });
    }
    catch (error) {
        console.error("Failed to update provider availability:", error);
        return NextResponse.json({ message: "Failed to update provider availability." }, { status: 500 });
    }
}
