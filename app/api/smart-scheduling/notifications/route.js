import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { normalizeAiLanguage } from "@/lib/ai-language";
import { tScheduling } from "@/lib/scheduling-messages";

export async function GET(request) {
    const language = normalizeAiLanguage(new URL(request.url).searchParams.get("language"));
    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ message: tScheduling("unauthorized", language) }, { status: 401 });
    }

    try {
        const [rows] = await db.query(
            `SELECT id, type, title, message, scheduled_for AS scheduledFor, is_read AS isRead, created_at AS createdAt
       FROM booking_notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 30`,
            [user.id],
        );
        return NextResponse.json(rows.map((row) => ({ ...row, isRead: Boolean(row.isRead) })));
    }
    catch {
        return NextResponse.json([]);
    }
}

export async function PATCH(request) {
    const language = normalizeAiLanguage(new URL(request.url).searchParams.get("language"));
    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ message: tScheduling("unauthorized", language) }, { status: 401 });
    }

    const body = await request.json();
    const ids = Array.isArray(body.ids) ? body.ids.map(Number).filter(Boolean) : [];

    if (ids.length === 0) {
        try {
            await db.query(`UPDATE booking_notifications SET is_read = 1 WHERE user_id = ?`, [user.id]);
        }
        catch {
            // ignore
        }
        return NextResponse.json({ success: true });
    }

    try {
        const placeholders = ids.map(() => "?").join(",");
        await db.query(
            `UPDATE booking_notifications SET is_read = 1 WHERE user_id = ? AND id IN (${placeholders})`,
            [user.id, ...ids],
        );
    }
    catch {
        // ignore
    }

    return NextResponse.json({ success: true });
}
