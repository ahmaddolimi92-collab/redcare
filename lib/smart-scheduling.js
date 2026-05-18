import { db } from "@/lib/db";
import { tScheduling } from "@/lib/scheduling-messages";
import { normalizeAiLanguage } from "@/lib/ai-language";

function getFallbackAvailability(targetType, targetId) {
    if (targetType === "doctor") {
        const byDoctor = {
            1: [
                { dayOfWeek: 1, startTime: "09:00:00", endTime: "13:00:00", isActive: true },
                { dayOfWeek: 3, startTime: "14:00:00", endTime: "18:00:00", isActive: true },
            ],
            2: [{ dayOfWeek: 2, startTime: "10:00:00", endTime: "15:00:00", isActive: true }],
            3: [{ dayOfWeek: 4, startTime: "08:00:00", endTime: "12:00:00", isActive: true }],
        };
        return byDoctor[targetId] ?? byDoctor[1];
    }
    if (targetType === "clinic" || targetType === "laboratory") {
        return [
            { dayOfWeek: 1, startTime: "08:00:00", endTime: "18:00:00", isActive: true },
            { dayOfWeek: 2, startTime: "08:00:00", endTime: "18:00:00", isActive: true },
            { dayOfWeek: 3, startTime: "08:00:00", endTime: "18:00:00", isActive: true },
        ];
    }
    return [{ dayOfWeek: 0, startTime: "00:00:00", endTime: "23:59:00", isActive: true }];
}

export async function fetchProviderAvailability(targetType, targetId) {
    try {
        const [availabilityRows] = await db.query(
            `SELECT day_of_week AS dayOfWeek, start_time AS startTime, end_time AS endTime, is_active AS isActive
       FROM provider_availability
       WHERE target_type = ? AND target_id = ? AND is_active = 1
       ORDER BY day_of_week ASC, start_time ASC`,
            [targetType, targetId],
        );
        const [dateOffRows] = await db.query(
            `SELECT unavailable_date AS unavailableDate
       FROM provider_unavailable_dates
       WHERE target_type = ? AND target_id = ?`,
            [targetType, targetId],
        );
        return {
            availability: availabilityRows.map((row) => ({ ...row, isActive: Boolean(row.isActive) })),
            unavailableDates: dateOffRows.map((row) => row.unavailableDate),
        };
    }
    catch {
        return {
            availability: getFallbackAvailability(targetType, targetId),
            unavailableDates: [],
        };
    }
}

const DISTRICT_KEYWORDS = [
    { en: "west", ar: "غرب" },
    { en: "east", ar: "شرق" },
    { en: "north", ar: "شمال" },
    { en: "south", ar: "جنوب" },
    { en: "central", ar: "وسط" },
];

export function toYmd(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function buildAvailableSlots(slots, unavailableDates, daysAhead = 14) {
    const options = [];
    const now = new Date();
    const blocked = new Set(unavailableDates ?? []);

    for (let offset = 0; offset <= daysAhead; offset += 1) {
        const date = new Date(now);
        date.setDate(now.getDate() + offset);
        const day = date.getDay();
        const dateYmd = toYmd(date);
        if (blocked.has(dateYmd))
            continue;

        const daySlots = (slots ?? []).filter((slot) => slot.isActive && slot.dayOfWeek === day);
        for (const slot of daySlots) {
            const [startHour, startMinute] = slot.startTime.slice(0, 5).split(":").map(Number);
            const [endHour, endMinute] = slot.endTime.slice(0, 5).split(":").map(Number);
            const start = new Date(date);
            start.setHours(startHour, startMinute, 0, 0);
            const end = new Date(date);
            end.setHours(endHour, endMinute, 0, 0);

            for (let time = new Date(start); time < end; time = new Date(time.getTime() + 30 * 60 * 1000)) {
                if (time <= now)
                    continue;
                const isoLocal = `${toYmd(time)}T${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}`;
                options.push({
                    value: isoLocal,
                    dateYmd: toYmd(time),
                    time: `${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}:00`,
                    hour: time.getHours(),
                    dayOfWeek: day,
                    label: isoLocal,
                });
            }
        }
    }
    return options;
}

export function districtMatchScore(userArea, facilityAddress) {
    const area = String(userArea ?? "").toLowerCase().trim();
    const address = String(facilityAddress ?? "").toLowerCase();
    if (!area || !address)
        return 0;

    for (const keyword of DISTRICT_KEYWORDS) {
        const matchesArea = area.includes(keyword.en) || area.includes(keyword.ar);
        const matchesAddress = address.includes(keyword.en) || address.includes(keyword.ar);
        if (matchesArea && matchesAddress)
            return 25;
    }
    return area.split(/\s+/).some((token) => token.length > 3 && address.includes(token)) ? 12 : 0;
}

export function getPeakFactor(hour, targetType, testType) {
    const h = Number(hour);
    let factor = 0;

    if (targetType === "laboratory" || testType === "analysis") {
        if (h >= 7 && h <= 10)
            factor = 0.9;
        else if (h >= 14 && h <= 16)
            factor = 0.85;
        else if (h >= 11 && h <= 13)
            factor = 0.5;
    }
    else if (targetType === "doctor") {
        if (h >= 10 && h <= 12)
            factor = 0.85;
        else if (h >= 16 && h <= 18)
            factor = 0.8;
    }
    else if (targetType === "hospital") {
        if (h >= 9 && h <= 20)
            factor = 0.6;
    }
    else {
        if (h >= 9 && h <= 11)
            factor = 0.7;
        else if (h >= 15 && h <= 17)
            factor = 0.65;
    }

    return factor;
}

export async function countBookingsPerSlot(targetType, targetId) {
    const counts = new Map();
    try {
        const [rows] = await db.query(
            `SELECT appointment_at AS appointmentAt
       FROM bookings
       WHERE target_type = ? AND target_id = ?
         AND status IN ('pending', 'confirmed')
         AND appointment_at >= NOW()
         AND appointment_at < DATE_ADD(NOW(), INTERVAL 14 DAY)`,
            [targetType, targetId],
        );
        for (const row of rows) {
            const dt = new Date(row.appointmentAt);
            const key = `${toYmd(dt)}T${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
            counts.set(key, (counts.get(key) ?? 0) + 1);
        }
    }
    catch {
        // Offline / DB unavailable — use heuristic only.
    }
    return counts;
}

export function estimateWaitMinutes(bookingCount, peakFactor) {
    const base = 10;
    const perBooking = 12;
    const peakExtra = Math.round(peakFactor * 20);
    return base + bookingCount * perBooking + peakExtra;
}

export function crowdLevelFromWait(waitMinutes) {
    if (waitMinutes <= 20)
        return "low";
    if (waitMinutes <= 35)
        return "medium";
    return "high";
}

export function scoreAndRankSlots(slots, context) {
    const {
        bookingCounts,
        userArea,
        facilityAddress,
        targetType,
        testType,
        language,
    } = context;

    const ranked = slots.map((slot) => {
        const bookingCount = bookingCounts.get(slot.value) ?? 0;
        const peakFactor = getPeakFactor(slot.hour, targetType, testType);
        const waitMinutes = estimateWaitMinutes(bookingCount, peakFactor);
        const crowdLevel = crowdLevelFromWait(waitMinutes);
        const distanceScore = districtMatchScore(userArea, facilityAddress);

        let score = 100;
        score -= bookingCount * 18;
        score -= peakFactor * 22;
        score += distanceScore;
        score -= Math.min(waitMinutes, 60) * 0.35;

        if (targetType === "laboratory" && testType === "imaging" && slot.hour >= 8 && slot.hour <= 15) {
            score += 5;
        }

        const crowdLabel =
            crowdLevel === "high"
                ? tScheduling("crowdHigh", language)
                : crowdLevel === "medium"
                  ? tScheduling("crowdMedium", language)
                  : tScheduling("crowdLow", language);

        return {
            ...slot,
            score: Math.round(score),
            bookingCount,
            peakFactor: Math.round(peakFactor * 100),
            waitMinutes,
            crowdLevel,
            crowdLabel,
            distanceScore,
            recommended: false,
        };
    });

    ranked.sort((a, b) => b.score - a.score);
    if (ranked[0]) {
        ranked[0].recommended = true;
    }
    return ranked;
}

export async function getPatientSchedulingPrefs(userId) {
    try {
        const [rows] = await db.query(
            `SELECT area, preferred_test_type AS preferredTestType, notify_enabled AS notifyEnabled
       FROM patient_scheduling_preferences
       WHERE user_id = ?`,
            [userId],
        );
        return rows[0] ?? { area: null, preferredTestType: null, notifyEnabled: true };
    }
    catch {
        return { area: null, preferredTestType: null, notifyEnabled: true };
    }
}

export async function savePatientSchedulingPrefs(userId, prefs) {
    try {
        await db.query(
            `INSERT INTO patient_scheduling_preferences (user_id, area, preferred_test_type, notify_enabled)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         area = VALUES(area),
         preferred_test_type = VALUES(preferred_test_type),
         notify_enabled = VALUES(notify_enabled)`,
            [
                userId,
                prefs.area?.trim() || null,
                prefs.preferredTestType?.trim() || null,
                prefs.notifyEnabled !== false,
            ],
        );
        return true;
    }
    catch {
        return false;
    }
}

export async function createBookingNotification(userId, payload) {
    try {
        await db.query(
            `INSERT INTO booking_notifications (user_id, booking_id, type, title, message, scheduled_for)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [
                userId,
                payload.bookingId ?? null,
                payload.type,
                payload.title,
                payload.message,
                payload.scheduledFor ?? null,
            ],
        );
    }
    catch {
        // Non-blocking.
    }
}

export function formatSlotLabel(slot, language) {
    const lang = normalizeAiLanguage(language);
    const dt = new Date(slot.value.replace("T", "T"));
    const locale = lang === "ar" ? "ar" : "en-US";
    const datePart = dt.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" });
    const timePart = dt.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
    return `${datePart} — ${timePart}`;
}
