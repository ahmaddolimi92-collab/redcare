import { NextResponse } from "next/server";
import { db } from "@/lib/db";
function getFallbackAvailability(targetType, targetId) {
    if (targetType === "doctor") {
        const byDoctor = {
            1: [
                { dayOfWeek: 1, startTime: "09:00:00", endTime: "13:00:00", isActive: true },
                { dayOfWeek: 3, startTime: "14:00:00", endTime: "18:00:00", isActive: true },
            ],
            2: [
                { dayOfWeek: 2, startTime: "10:00:00", endTime: "15:00:00", isActive: true },
                { dayOfWeek: 4, startTime: "09:30:00", endTime: "12:30:00", isActive: true },
            ],
            3: [
                { dayOfWeek: 0, startTime: "08:00:00", endTime: "12:00:00", isActive: true },
                { dayOfWeek: 5, startTime: "13:00:00", endTime: "17:00:00", isActive: true },
            ],
        };
        return byDoctor[targetId] ?? byDoctor[1];
    }
    if (targetType === "clinic" || targetType === "laboratory") {
        return [
            { dayOfWeek: 1, startTime: "08:00:00", endTime: "18:00:00", isActive: true },
            { dayOfWeek: 2, startTime: "08:00:00", endTime: "18:00:00", isActive: true },
            { dayOfWeek: 3, startTime: "08:00:00", endTime: "18:00:00", isActive: true },
            { dayOfWeek: 4, startTime: "08:00:00", endTime: "18:00:00", isActive: true },
        ];
    }
    return [{ dayOfWeek: 0, startTime: "00:00:00", endTime: "23:59:00", isActive: true }];
}
export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const targetType = searchParams.get("targetType");
    const targetId = Number(searchParams.get("targetId"));
    if (!targetType || !["doctor", "clinic", "hospital", "laboratory"].includes(targetType)) {
        return NextResponse.json({ message: "Invalid targetType." }, { status: 400 });
    }
    if (!Number.isInteger(targetId) || targetId <= 0) {
        return NextResponse.json({ message: "Invalid targetId." }, { status: 400 });
    }
    try {
        const [availabilityRows] = await db.query(`SELECT
        id,
        target_type AS targetType,
        target_id AS targetId,
        day_of_week AS dayOfWeek,
        start_time AS startTime,
        end_time AS endTime,
        is_active AS isActive
       FROM provider_availability
       WHERE target_type = ? AND target_id = ?
       ORDER BY day_of_week ASC, start_time ASC`, [targetType, targetId]);
        const [dateOffRows] = await db.query(`SELECT id, unavailable_date AS unavailableDate, reason
       FROM provider_unavailable_dates
       WHERE target_type = ? AND target_id = ?
       ORDER BY unavailable_date ASC`, [targetType, targetId]);
        return NextResponse.json({
            targetType,
            targetId,
            availability: availabilityRows.map((row) => ({
                ...row,
                isActive: Boolean(row.isActive),
            })),
            unavailableDates: dateOffRows,
        });
    }
    catch (error) {
        console.error("Failed to fetch availability:", error);
        const fallbackAvailability = getFallbackAvailability(targetType, targetId).map((slot, index) => ({
            id: -(index + 1),
            targetType,
            targetId,
            ...slot,
        }));
        return NextResponse.json({
            targetType,
            targetId,
            availability: fallbackAvailability,
            unavailableDates: [],
            offlineMode: true,
        });
    }
}
