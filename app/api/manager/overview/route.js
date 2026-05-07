import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { listOfflineUsers } from "@/lib/offline-auth-store";
export async function GET() {
    const user = await getCurrentUser();
    if (!user || user.role !== "manager") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    try {
        const [userRows] = await db.query(`SELECT id, full_name AS fullName, email, role, created_at AS createdAt
     FROM users
     ORDER BY created_at DESC`);
        const [counts] = await db.query(`SELECT
      (SELECT COUNT(*) FROM users) AS totalUsers,
      (SELECT COUNT(*) FROM users WHERE role = 'patient') AS totalPatients,
      (SELECT COUNT(*) FROM users WHERE role IN ('doctor', 'clinic', 'hospital', 'laboratory')) AS totalProviders,
      (SELECT COUNT(*) FROM bookings) AS totalBookings`);
        return NextResponse.json({
            stats: counts[0] ?? { totalUsers: 0, totalPatients: 0, totalProviders: 0, totalBookings: 0 },
            users: userRows,
        });
    }
    catch {
        const users = await listOfflineUsers();
        const stats = {
            totalUsers: users.length,
            totalPatients: users.filter((item) => item.role === "patient").length,
            totalProviders: users.filter((item) => ["doctor", "clinic", "hospital", "laboratory"].includes(item.role)).length,
            totalBookings: 0,
        };
        return NextResponse.json({ stats, users, source: "offline" });
    }
}
