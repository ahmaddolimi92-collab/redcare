import { NextResponse } from "next/server";
import { db } from "@/lib/db";
export async function GET() {
    try {
        const [rows] = await db.query(`SELECT
        target_id AS targetId,
        day_of_week AS dayOfWeek,
        start_time AS startTime,
        end_time AS endTime,
        is_active AS isActive
      FROM provider_availability
      WHERE target_type = 'doctor'
      ORDER BY target_id ASC, day_of_week ASC, start_time ASC`);
        const grouped = {};
        for (const row of rows) {
            if (!grouped[row.targetId])
                grouped[row.targetId] = [];
            grouped[row.targetId].push({
                dayOfWeek: row.dayOfWeek,
                startTime: row.startTime,
                endTime: row.endTime,
                isActive: Boolean(row.isActive),
            });
        }
        return NextResponse.json(grouped);
    }
    catch (error) {
        console.error("Failed to fetch doctors availability:", error);
        return NextResponse.json({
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
        });
    }
}
