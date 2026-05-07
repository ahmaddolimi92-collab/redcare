import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { resolveProviderEntity } from "@/lib/provider-entity";
import { listOfflineBookingsForProvider } from "@/lib/offline-bookings-store";
import { findOfflineUserById } from "@/lib/offline-auth-store";
async function resolvePatientName(patientUserId) {
    if (patientUserId > 0) {
        try {
            const [rows] = await db.query("SELECT full_name AS fullName FROM users WHERE id = ? LIMIT 1", [patientUserId]);
            if (rows[0]?.fullName)
                return rows[0].fullName;
        }
        catch {
            // DB unavailable
        }
    }
    const offline = await findOfflineUserById(patientUserId);
    if (offline?.fullName)
        return offline.fullName;
    return `Patient (#${patientUserId})`;
}
export async function GET() {
    const user = await getCurrentUser();
    if (!user || !["doctor", "clinic", "hospital", "laboratory"].includes(user.role)) {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const scope = await resolveProviderEntity(user);
    if (!scope) {
        return NextResponse.json([], { status: 200 });
    }
    const { entityId, role: providerRole } = scope;
    let dbRows = [];
    try {
        const [bookingsRows] = await db.query(`SELECT
      b.id,
      u.full_name AS patientName,
      b.appointment_at AS appointmentAt,
      b.notes,
      b.status
     FROM bookings b
     INNER JOIN patient_profiles p ON p.id = b.patient_id
     INNER JOIN users u ON u.id = p.user_id
     WHERE b.target_type = ? AND b.target_id = ?
     ORDER BY b.appointment_at DESC`, [providerRole, entityId]);
        dbRows = bookingsRows;
    }
    catch {
        // Offline / broken DB — still return file-based bookings
    }
    const offlineBookings = await listOfflineBookingsForProvider(providerRole, entityId);
    const offlineRows = [];
    for (const b of offlineBookings) {
        offlineRows.push({
            id: b.id,
            patientName: await resolvePatientName(b.patientUserId),
            appointmentAt: b.appointmentAt,
            notes: b.notes,
            status: b.status,
        });
    }
    const seen = new Set(dbRows.map((r) => `${r.appointmentAt}|${r.patientName}|${r.status}`));
    const merged = [...dbRows];
    for (const row of offlineRows) {
        const key = `${row.appointmentAt}|${row.patientName}|${row.status}`;
        if (!seen.has(key)) {
            seen.add(key);
            merged.push(row);
        }
    }
    merged.sort((a, b) => new Date(b.appointmentAt).getTime() - new Date(a.appointmentAt).getTime());
    return NextResponse.json(merged);
}
