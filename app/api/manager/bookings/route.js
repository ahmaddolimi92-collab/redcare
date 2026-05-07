import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { listAllOfflineBookings } from "@/lib/offline-bookings-store";
import { listOfflineUsers } from "@/lib/offline-auth-store";
export async function GET() {
    const user = await getCurrentUser();
    if (!user || user.role !== "manager") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    try {
        const [rows] = await db.query(`SELECT
      b.id,
      u.full_name AS patientName,
      b.target_type AS targetType,
      b.target_id AS targetId,
      CASE
        WHEN b.target_type = 'doctor' THEN (SELECT d.name FROM doctors d WHERE d.id = b.target_id)
        WHEN b.target_type = 'clinic' THEN (SELECT c.name FROM clinics c WHERE c.id = b.target_id)
        WHEN b.target_type = 'hospital' THEN (SELECT h.name FROM hospitals h WHERE h.id = b.target_id)
        WHEN b.target_type = 'laboratory' THEN (SELECT l.name FROM laboratories l WHERE l.id = b.target_id)
        ELSE NULL
      END AS targetName,
      b.appointment_at AS appointmentAt,
      b.status,
      b.notes
    FROM bookings b
    INNER JOIN patient_profiles p ON p.id = b.patient_id
    INNER JOIN users u ON u.id = p.user_id
    ORDER BY b.appointment_at DESC`);
        return NextResponse.json(rows);
    }
    catch {
        const [bookings, users] = await Promise.all([listAllOfflineBookings(), listOfflineUsers()]);
        const usersById = new Map(users.map((item) => [Number(item.id), item]));
        const mapped = bookings.map((item) => ({
            id: item.id,
            patientName: usersById.get(Number(item.patientUserId))?.fullName ?? "Unknown Patient",
            targetType: item.targetType,
            targetId: item.targetId,
            targetName: item.targetName ?? null,
            appointmentAt: item.appointmentAt,
            status: item.status,
            notes: item.notes ?? null,
        }));
        return NextResponse.json(mapped);
    }
}
