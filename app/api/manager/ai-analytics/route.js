import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
    const user = await getCurrentUser();
    if (!user || user.role !== "manager") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    try {
        const [usageRows] = await db.query(
            `SELECT feature, COUNT(*) AS count
       FROM ai_usage_events
       GROUP BY feature`,
        );

        const [totals] = await db.query(
            `SELECT
        (SELECT COUNT(*) FROM ai_chats WHERE role = 'user') AS chatMessages,
        (SELECT COUNT(DISTINCT session_id) FROM ai_chats) AS chatSessions,
        (SELECT COUNT(*) FROM lab_analyses) AS labUploads,
        (SELECT COUNT(*) FROM health_recommendations) AS recommendationRuns,
        (SELECT COUNT(DISTINCT user_id) FROM ai_usage_events WHERE user_id IS NOT NULL) AS engagedUsers`,
        );

        const [recent] = await db.query(
            `SELECT feature, COUNT(*) AS count
       FROM ai_usage_events
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       GROUP BY feature`,
        );

        const usageByFeature = {};
        for (const row of usageRows) {
            usageByFeature[row.feature] = Number(row.count);
        }

        const usageLast7Days = {};
        for (const row of recent) {
            usageLast7Days[row.feature] = Number(row.count);
        }

        return NextResponse.json({
            totals: totals[0] ?? {},
            usageByFeature,
            usageLast7Days,
        });
    }
    catch (error) {
        console.error("AI analytics failed:", error);
        return NextResponse.json({
            totals: {
                chatMessages: 0,
                chatSessions: 0,
                labUploads: 0,
                recommendationRuns: 0,
                engagedUsers: 0,
            },
            usageByFeature: {},
            usageLast7Days: {},
            source: "unavailable",
        });
    }
}
