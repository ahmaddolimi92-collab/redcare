import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { resolveProviderEntity } from "@/lib/provider-entity";
import { updateOfflineBookingStatus } from "@/lib/offline-bookings-store";
export async function PATCH(request, context) {
    const user = await getCurrentUser();
    if (!user || !["doctor", "clinic", "hospital", "laboratory"].includes(user.role)) {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const scope = await resolveProviderEntity(user);
    if (!scope) {
        return NextResponse.json({ message: "Provider profile not found." }, { status: 403 });
    }
    const params = await context.params;
    const idParam = params?.id;
    const bookingId = Number(idParam);
    if (!Number.isFinite(bookingId) || bookingId === 0) {
        return NextResponse.json({ message: "Invalid booking id." }, { status: 400 });
    }
    let body;
    try {
        body = await request.json();
    }
    catch {
        return NextResponse.json({ message: "Invalid JSON." }, { status: 400 });
    }
    const status = body.status;
    if (status !== "confirmed" && status !== "cancelled") {
        return NextResponse.json({ message: "Status must be confirmed or cancelled." }, { status: 400 });
    }
    if (bookingId < 0) {
        const result = await updateOfflineBookingStatus(bookingId, status, scope.role, scope.entityId);
        if (!result.ok) {
            if (result.reason === "not_found")
                return NextResponse.json({ message: "Booking not found." }, { status: 404 });
            if (result.reason === "forbidden")
                return NextResponse.json({ message: "Forbidden." }, { status: 403 });
            if (result.reason === "not_pending")
                return NextResponse.json({ message: "Booking is no longer pending." }, { status: 409 });
            return NextResponse.json({ message: "Cannot update booking." }, { status: 400 });
        }
        return NextResponse.json({ success: true });
    }
    try {
        const [result] = await db.query(`UPDATE bookings
       SET status = ?
       WHERE id = ?
         AND target_type = ?
         AND target_id = ?
         AND status = 'pending'`, [status, bookingId, scope.role, scope.entityId]);
        const affected = result.affectedRows ?? 0;
        if (affected === 0) {
            return NextResponse.json({ message: "Booking not found or already processed." }, { status: 404 });
        }
        return NextResponse.json({ success: true });
    }
    catch {
        return NextResponse.json({ message: "Database error." }, { status: 500 });
    }
}
