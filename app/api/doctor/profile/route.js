import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSessionToken, getSessionCookieName, getCurrentUser, hashPassword, verifyPasswordFlexible, } from "@/lib/auth";
import { findOfflineUserById, updateOfflineUserById } from "@/lib/offline-auth-store";
import { getRegisteredDoctors, patchRegisteredDoctorById } from "@/lib/user-registered-healthcare-store";
import { resolveProviderEntity } from "@/lib/provider-entity";
import { DOCTORS_FALLBACK } from "@/lib/doctors-fallback";
function isSafePublicImagePath(p) {
    if (typeof p !== "string" || p.length < 2 || p.length > 500)
        return false;
    if (!p.startsWith("/") || p.includes(".."))
        return false;
    return /^\/[a-zA-Z0-9/_\-.]+$/.test(p);
}
async function loadDoctorRow(entityId) {
    try {
        const [rows] = await db.query(`SELECT id, name, image, specialty, hospital, experience
       FROM doctors WHERE id = ? LIMIT 1`, [entityId]);
        if (rows[0])
            return rows[0];
    }
    catch {
        // ignore
    }
    const reg = await getRegisteredDoctors();
    const fromReg = reg.find((d) => Number(d.id) === Number(entityId));
    if (fromReg)
        return fromReg;
    return DOCTORS_FALLBACK.find((d) => Number(d.id) === Number(entityId)) ?? null;
}
export async function GET() {
    const user = await getCurrentUser();
    if (!user || user.role !== "doctor") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const scope = await resolveProviderEntity(user);
    if (!scope || scope.role !== "doctor") {
        return NextResponse.json({ message: "Doctor profile not linked." }, { status: 404 });
    }
    const doctorRow = await loadDoctorRow(scope.entityId);
    return NextResponse.json({
        email: user.email,
        fullName: user.fullName,
        displayName: doctorRow?.name ?? user.fullName,
        image: doctorRow?.image ?? "/images/doctor-1.jpg",
        specialty: doctorRow?.specialty ?? null,
        hospital: doctorRow?.hospital ?? null,
        experience: doctorRow?.experience ?? null,
    });
}
function setSessionCookie(response, userId, role, fullName, email) {
    const token = createSessionToken(userId, role, { fullName, email });
    response.cookies.set(getSessionCookieName(), token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
    });
}
export async function PATCH(request) {
    const user = await getCurrentUser();
    if (!user || user.role !== "doctor") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const scope = await resolveProviderEntity(user);
    if (!scope || scope.role !== "doctor") {
        return NextResponse.json({ message: "Doctor profile not linked." }, { status: 404 });
    }
    let body;
    try {
        body = await request.json();
    }
    catch {
        return NextResponse.json({ message: "Invalid JSON." }, { status: 400 });
    }
    const displayName = (body.displayName ?? body.fullName)?.trim();
    const image = body.image?.trim();
    const currentPassword = body.currentPassword ?? "";
    const newPassword = body.newPassword ?? "";
    if (newPassword && newPassword.length < 6) {
        return NextResponse.json({ message: "New password must be at least 6 characters." }, { status: 400 });
    }
    if (newPassword && !currentPassword) {
        return NextResponse.json({ message: "Current password is required to set a new password." }, { status: 400 });
    }
    if (image != null && image !== "" && !isSafePublicImagePath(image)) {
        return NextResponse.json({ message: "Invalid image path. Use a path under /images/ (e.g. /images/doctor-1.jpg)." }, { status: 400 });
    }
    const hasDisplayName = Boolean(displayName);
    const hasImage = typeof image === "string" && image.trim() !== "";
    const hasPasswordChange = Boolean(newPassword);
    if (!hasDisplayName && !hasImage && !hasPasswordChange) {
        return NextResponse.json({ message: "No changes provided." }, { status: 400 });
    }
    const numericId = typeof user.id === "number" ? user.id : Number(user.id);
    if (numericId < 0) {
        const off = await findOfflineUserById(numericId);
        if (!off) {
            return NextResponse.json({
                message: "Editing is not available for this demo login. Register a doctor account to use a personal profile.",
            }, { status: 403 });
        }
        if (newPassword) {
            if (!verifyPasswordFlexible(currentPassword, off.passwordHash)) {
                return NextResponse.json({ message: "Current password is incorrect." }, { status: 401 });
            }
            await updateOfflineUserById(numericId, { passwordHash: hashPassword(newPassword) });
        }
        const nextName = displayName || undefined;
        if (nextName) {
            await updateOfflineUserById(numericId, { fullName: nextName });
            await patchRegisteredDoctorById(scope.entityId, { name: nextName });
        }
        if (image) {
            await patchRegisteredDoctorById(scope.entityId, { image });
        }
        const updatedOff = await findOfflineUserById(numericId);
        const finalName = updatedOff?.fullName ?? nextName ?? user.fullName;
        const response = NextResponse.json({ success: true, fullName: finalName });
        setSessionCookie(response, numericId, "doctor", finalName, user.email);
        return response;
    }
    try {
        const [userRows] = await db.query("SELECT password_hash AS passwordHash FROM users WHERE id = ? LIMIT 1", [numericId]);
        const row = userRows[0];
        if (!row) {
            return NextResponse.json({ message: "User not found." }, { status: 404 });
        }
        if (newPassword) {
            if (!verifyPasswordFlexible(currentPassword, row.passwordHash)) {
                return NextResponse.json({ message: "Current password is incorrect." }, { status: 401 });
            }
            const newHash = hashPassword(newPassword);
            await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [newHash, numericId]);
        }
        if (displayName) {
            await db.query("UPDATE users SET full_name = ? WHERE id = ?", [displayName, numericId]);
            await db.query("UPDATE doctors SET name = ? WHERE id = ?", [displayName, scope.entityId]);
        }
        if (image) {
            await db.query("UPDATE doctors SET image = ? WHERE id = ?", [image, scope.entityId]);
        }
        const [nameRows] = await db.query("SELECT full_name AS fullName FROM users WHERE id = ? LIMIT 1", [numericId]);
        const finalName = nameRows[0]?.fullName ?? displayName ?? user.fullName;
        const response = NextResponse.json({ success: true, fullName: finalName });
        setSessionCookie(response, numericId, "doctor", finalName, user.email);
        return response;
    }
    catch (e) {
        console.error("Doctor profile PATCH:", e);
        return NextResponse.json({ message: "Could not update profile." }, { status: 500 });
    }
}
