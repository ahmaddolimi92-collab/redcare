import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { addOfflineBooking, hasOfflineBookingConflict, listOfflineBookingsForPatient, } from "@/lib/offline-bookings-store";
import { notifyBookingConfirmed } from "@/lib/scheduling-notifications";
import { normalizeAiLanguage } from "@/lib/ai-language";
async function resolveTargetName(targetType, targetId) {
    try {
        if (targetType === "doctor") {
            const [rows] = await db.query("SELECT name FROM doctors WHERE id = ? LIMIT 1", [targetId]);
            return rows[0]?.name ?? "Doctor";
        }
        if (targetType === "clinic") {
            const [rows] = await db.query("SELECT name FROM clinics WHERE id = ? LIMIT 1", [targetId]);
            return rows[0]?.name ?? "Clinic";
        }
        if (targetType === "hospital") {
            const [rows] = await db.query("SELECT name FROM hospitals WHERE id = ? LIMIT 1", [targetId]);
            return rows[0]?.name ?? "Hospital";
        }
        if (targetType === "laboratory") {
            const [rows] = await db.query("SELECT name FROM laboratories WHERE id = ? LIMIT 1", [targetId]);
            return rows[0]?.name ?? "Laboratory";
        }
    }
    catch {
        // ignore
    }
    return "Provider";
}

function parseAppointmentInput(value) {
    const normalized = value.trim();
    const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (!match)
        return null;
    const [, year, month, day, hour, minute, second = "00"] = match;
    const appointmentDateOnly = `${year}-${month}-${day}`;
    const appointmentTime = `${hour}:${minute}:${second}`;
    const appointmentAtDb = `${appointmentDateOnly} ${appointmentTime}`;
    const dayOfWeek = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay();
    return { appointmentDateOnly, appointmentTime, appointmentAtDb, dayOfWeek };
}
export async function GET() {
    const user = await getCurrentUser();
    if (!user || user.role !== "patient") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    try {
        const [patientRows] = await db.query("SELECT id FROM patient_profiles WHERE user_id = ? LIMIT 1", [user.id]);
        const patient = patientRows[0];
        if (!patient) {
            return NextResponse.json([], { status: 200 });
        }
        const [rows] = await db.query(`SELECT
        b.id,
        b.patient_id AS patientId,
        b.target_type AS targetType,
        b.target_id AS targetId,
        b.appointment_at AS appointmentAt,
        b.notes,
        b.status,
        b.created_at AS createdAt,
        CASE
          WHEN b.target_type = 'doctor' THEN (SELECT d.name FROM doctors d WHERE d.id = b.target_id)
          WHEN b.target_type = 'clinic' THEN (SELECT c.name FROM clinics c WHERE c.id = b.target_id)
          WHEN b.target_type = 'hospital' THEN (SELECT h.name FROM hospitals h WHERE h.id = b.target_id)
          WHEN b.target_type = 'laboratory' THEN (SELECT l.name FROM laboratories l WHERE l.id = b.target_id)
          ELSE NULL
        END AS targetName
       FROM bookings b
       WHERE b.patient_id = ?
       ORDER BY b.appointment_at DESC`, [patient.id]);
        return NextResponse.json(rows);
    }
    catch {
        const offline = await listOfflineBookingsForPatient(user.id);
        return NextResponse.json(offline);
    }
}
export async function POST(request) {
    const user = await getCurrentUser();
    if (!user || user.role !== "patient") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const body = (await request.json());
    const targetType = body.targetType;
    const targetId = Number(body.targetId);
    const appointmentAt = body.appointmentAt;
    const notes = body.notes?.trim() || null;
    if (!targetType || !["doctor", "clinic", "hospital", "laboratory"].includes(targetType)) {
        return NextResponse.json({ message: "Invalid booking target type." }, { status: 400 });
    }
    if (!Number.isInteger(targetId) || targetId <= 0) {
        return NextResponse.json({ message: "Invalid target id." }, { status: 400 });
    }
    if (!appointmentAt) {
        return NextResponse.json({ message: "Appointment date is required." }, { status: 400 });
    }
    const parsedAppointment = parseAppointmentInput(appointmentAt);
    if (!parsedAppointment) {
        return NextResponse.json({ message: "Invalid appointment date." }, { status: 400 });
    }
    const { appointmentDateOnly, appointmentTime, appointmentAtDb, dayOfWeek } = parsedAppointment;
    try {
        const [patientRows] = await db.query("SELECT id FROM patient_profiles WHERE user_id = ? LIMIT 1", [user.id]);
        const patient = patientRows[0];
        if (!patient) {
            return NextResponse.json({ message: "Patient profile not found." }, { status: 404 });
        }
        const [slots] = await db.query(`SELECT id
       FROM provider_availability
       WHERE target_type = ?
         AND target_id = ?
         AND day_of_week = ?
         AND is_active = 1
         AND start_time <= ?
         AND end_time > ?
       LIMIT 1`, [targetType, targetId, dayOfWeek, appointmentTime, appointmentTime]);
        if (slots.length === 0) {
            return NextResponse.json({ message: "Selected time is خارج الأوقات المتاحة." }, { status: 400 });
        }
        const [blockedDateRows] = await db.query(`SELECT id
       FROM provider_unavailable_dates
       WHERE target_type = ?
         AND target_id = ?
         AND unavailable_date = ?
       LIMIT 1`, [targetType, targetId, appointmentDateOnly]);
        if (blockedDateRows.length > 0) {
            return NextResponse.json({ message: "Selected date is not available." }, { status: 400 });
        }
        const [conflicts] = await db.query(`SELECT id
       FROM bookings
       WHERE target_type = ?
         AND target_id = ?
         AND appointment_at = ?
         AND status IN ('pending', 'confirmed')
       LIMIT 1`, [targetType, targetId, appointmentAtDb]);
        if (conflicts.length > 0) {
            return NextResponse.json({ message: "This time slot is already booked." }, { status: 409 });
        }
        await db.query(`INSERT INTO bookings (patient_id, target_type, target_id, appointment_at, notes, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`, [patient.id, targetType, targetId, appointmentAtDb, notes]);
        const targetName = await resolveTargetName(targetType, targetId);
        await notifyBookingConfirmed(
            user.id,
            appointmentAtDb,
            targetName,
            normalizeAiLanguage(body.language),
        );
        return NextResponse.json({ success: true }, { status: 201 });
    }
    catch {
        const hasConflict = await hasOfflineBookingConflict(targetType, targetId, appointmentAtDb);
        if (hasConflict) {
            return NextResponse.json({ message: "This time slot is already booked." }, { status: 409 });
        }
        await addOfflineBooking(user.id, targetType, targetId, appointmentAtDb, notes);
        return NextResponse.json({ success: true, offlineMode: true }, { status: 201 });
    }
}
