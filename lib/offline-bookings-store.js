import { promises as fs } from "fs";
import path from "path";
const dataDir = path.join(process.cwd(), "data");
const bookingsFilePath = path.join(dataDir, "offline-bookings.json");
async function ensureStore() {
    await fs.mkdir(dataDir, { recursive: true });
    try {
        await fs.access(bookingsFilePath);
    }
    catch {
        await fs.writeFile(bookingsFilePath, "[]", "utf8");
    }
}
async function readBookings() {
    await ensureStore();
    try {
        const raw = await fs.readFile(bookingsFilePath, "utf8");
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}
async function writeBookings(bookings) {
    await ensureStore();
    await fs.writeFile(bookingsFilePath, JSON.stringify(bookings, null, 2), "utf8");
}
export async function listOfflineBookingsForPatient(patientUserId) {
    const bookings = await readBookings();
    return bookings
        .filter((booking) => booking.patientUserId === patientUserId)
        .sort((a, b) => Date.parse(b.appointmentAt) - Date.parse(a.appointmentAt));
}
export async function listOfflineBookingsForProvider(targetType, targetId) {
    const bookings = await readBookings();
    const tid = Number(targetId);
    return bookings
        .filter((booking) => booking.targetType === targetType && Number(booking.targetId) === tid)
        .sort((a, b) => Date.parse(b.appointmentAt) - Date.parse(a.appointmentAt));
}
export async function listAllOfflineBookings() {
    const bookings = await readBookings();
    return bookings.slice().sort((a, b) => Date.parse(b.appointmentAt) - Date.parse(a.appointmentAt));
}
export async function hasOfflineBookingConflict(targetType, targetId, appointmentAt) {
    const bookings = await readBookings();
    return bookings.some((booking) => booking.targetType === targetType &&
        booking.targetId === targetId &&
        booking.appointmentAt === appointmentAt &&
        (booking.status === "pending" || booking.status === "confirmed"));
}
export async function updateOfflineBookingStatus(bookingId, status, expectedTargetType, expectedTargetId) {
    if (status !== "confirmed" && status !== "cancelled") {
        return { ok: false, reason: "invalid_status" };
    }
    const bookings = await readBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1)
        return { ok: false, reason: "not_found" };
    const b = bookings[idx];
    if (b.targetType !== expectedTargetType || Number(b.targetId) !== Number(expectedTargetId)) {
        return { ok: false, reason: "forbidden" };
    }
    if (b.status !== "pending")
        return { ok: false, reason: "not_pending" };
    bookings[idx] = { ...b, status };
    await writeBookings(bookings);
    return { ok: true };
}
export async function addOfflineBooking(patientUserId, targetType, targetId, appointmentAt, notes) {
    const bookings = await readBookings();
    const nextId = bookings.length === 0 ? -1 : Math.min(...bookings.map((item) => item.id)) - 1;
    const booking = {
        id: nextId,
        patientUserId,
        targetType,
        targetId,
        targetName: null,
        appointmentAt,
        notes,
        status: "pending",
        createdAt: new Date().toISOString(),
    };
    bookings.push(booking);
    await writeBookings(bookings);
    return booking;
}
