import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSessionToken, getSessionCookieName, getCurrentUser, hashPassword, verifyPasswordFlexible, } from "@/lib/auth";
import { findOfflineUserById, updateOfflineUserById } from "@/lib/offline-auth-store";
import { getRegisteredLaboratories, patchRegisteredLaboratoryById } from "@/lib/user-registered-healthcare-store";
import { resolveProviderEntity } from "@/lib/provider-entity";
import { normalizeLaboratory } from "@/lib/laboratory-utils";
import { normalizeServicesArray } from "@/lib/laboratory-services";
import { fallbackLaboratories } from "@/lib/fallback-data";

function isSafePublicImagePath(p) {
    if (typeof p !== "string" || p.length < 2 || p.length > 500) return false;
    if (!p.startsWith("/") || p.includes("..")) return false;
    return /^\/[a-zA-Z0-9/_\-.]+$/.test(p);
}

async function loadLaboratoryRow(entityId) {
    try {
        const [rows] = await db.query(
            `SELECT id, category, name, name_en AS nameEn, name_ar AS nameAr, image, address, services, hours, staff, phone
       FROM laboratories WHERE id = ? LIMIT 1`,
            [entityId],
        );
        if (rows[0]) {
            const row = rows[0];
            return normalizeLaboratory({
                ...row,
                nameEn: row.nameEn ?? row.name,
                nameAr: row.nameAr ?? row.name,
                services: typeof row.services === "string" ? JSON.parse(row.services) : row.services,
            });
        }
    }
    catch {
        // ignore
    }
    const reg = await getRegisteredLaboratories();
    const fromReg = reg.find((l) => Number(l.id) === Number(entityId));
    if (fromReg) return normalizeLaboratory(fromReg);
    const fb = fallbackLaboratories.find((l) => Number(l.id) === Number(entityId));
    return fb ? normalizeLaboratory(fb) : null;
}

export async function GET() {
    const user = await getCurrentUser();
    if (!user || user.role !== "laboratory") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const scope = await resolveProviderEntity(user);
    if (!scope || scope.role !== "laboratory") {
        return NextResponse.json({ message: "Laboratory profile not linked." }, { status: 404 });
    }
    const lab = await loadLaboratoryRow(scope.entityId);
    if (!lab) {
        return NextResponse.json({ message: "Laboratory not found." }, { status: 404 });
    }
    return NextResponse.json({
        email: user.email,
        fullName: user.fullName,
        nameEn: lab.nameEn,
        nameAr: lab.nameAr,
        category: lab.category,
        image: lab.image,
        address: lab.address,
        phone: lab.phone,
        hours: lab.hours,
        staff: lab.staff,
        services: lab.services ?? [],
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
    if (!user || user.role !== "laboratory") {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }
    const scope = await resolveProviderEntity(user);
    if (!scope || scope.role !== "laboratory") {
        return NextResponse.json({ message: "Laboratory profile not linked." }, { status: 404 });
    }
    let body;
    try {
        body = await request.json();
    }
    catch {
        return NextResponse.json({ message: "Invalid JSON." }, { status: 400 });
    }
    const nameEn = body.nameEn?.trim();
    const nameAr = body.nameAr?.trim();
    const image = body.image?.trim();
    const address = body.address?.trim();
    const phone = body.phone?.trim();
    const hours = body.hours?.trim();
    const staffRaw = body.staff;
    const category = body.category === "imaging" || body.category === "analysis" ? body.category : undefined;
    const currentPassword = body.currentPassword ?? "";
    const newPassword = body.newPassword ?? "";

    let services;
    if (body.services != null) {
        if (Array.isArray(body.services)) {
            services = normalizeServicesArray(body.services);
        }
        else if (typeof body.services === "string") {
            services = normalizeServicesArray(body.services.split(",").map((s) => s.trim()).filter(Boolean));
        }
    }

    if (newPassword && newPassword.length < 6) {
        return NextResponse.json({ message: "New password must be at least 6 characters." }, { status: 400 });
    }
    if (newPassword && !currentPassword) {
        return NextResponse.json({ message: "Current password is required to set a new password." }, { status: 400 });
    }
    if (image != null && image !== "" && !isSafePublicImagePath(image)) {
        return NextResponse.json({
            message: "Invalid image path. Use a path under /images/ (e.g. /images/laboratories/lab-amal-complex.png).",
        }, { status: 400 });
    }

    const hasChanges = Boolean(
        nameEn ||
        nameAr ||
        image ||
        address ||
        phone ||
        hours ||
        staffRaw !== undefined ||
        category ||
        body.services !== undefined ||
        newPassword,
    );
    if (!hasChanges) {
        return NextResponse.json({ message: "No changes provided." }, { status: 400 });
    }

    const numericId = typeof user.id === "number" ? user.id : Number(user.id);
    const entityId = scope.entityId;

    if (numericId < 0) {
        const off = await findOfflineUserById(numericId);
        if (!off) {
            return NextResponse.json({
                message: "Editing is not available for this demo login. Register a laboratory account to use a personal profile.",
            }, { status: 403 });
        }
        if (newPassword) {
            if (!verifyPasswordFlexible(currentPassword, off.passwordHash)) {
                return NextResponse.json({ message: "Current password is incorrect." }, { status: 401 });
            }
            await updateOfflineUserById(numericId, { passwordHash: hashPassword(newPassword) });
        }
        const patch = {};
        if (nameEn) {
            patch.nameEn = nameEn;
            await updateOfflineUserById(numericId, { fullName: nameEn });
        }
        if (nameAr != null) patch.nameAr = nameAr;
        if (image) patch.image = image;
        if (address) patch.address = address;
        if (phone) patch.phone = phone;
        if (hours) patch.hours = hours;
        if (staffRaw !== undefined) patch.staff = Math.max(0, Number(staffRaw) || 0);
        if (category) patch.category = category;
        if (services) patch.services = services;
        await patchRegisteredLaboratoryById(entityId, patch);
        const updatedOff = await findOfflineUserById(numericId);
        const finalName = updatedOff?.fullName ?? nameEn ?? user.fullName;
        const response = NextResponse.json({ success: true, fullName: finalName });
        setSessionCookie(response, numericId, "laboratory", finalName, user.email);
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
            await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [hashPassword(newPassword), numericId]);
        }
        if (nameEn) {
            await db.query("UPDATE users SET full_name = ? WHERE id = ?", [nameEn, numericId]);
        }
        const ne = nameEn || undefined;
        const na = nameAr !== undefined ? nameAr : undefined;
        if (ne || na !== undefined || image || address || phone || hours || staffRaw !== undefined || category || services) {
            const sets = [];
            const vals = [];
            if (ne) {
                sets.push("name = ?");
                vals.push(ne);
                sets.push("name_en = ?");
                vals.push(ne);
            }
            if (na !== undefined) {
                sets.push("name_ar = ?");
                vals.push(na);
            }
            if (image) {
                sets.push("image = ?");
                vals.push(image);
            }
            if (address) {
                sets.push("address = ?");
                vals.push(address);
            }
            if (phone) {
                sets.push("phone = ?");
                vals.push(phone);
            }
            if (hours) {
                sets.push("hours = ?");
                vals.push(hours);
            }
            if (staffRaw !== undefined) {
                sets.push("staff = ?");
                vals.push(Math.max(0, Number(staffRaw) || 0));
            }
            if (category) {
                sets.push("category = ?");
                vals.push(category);
            }
            if (services) {
                sets.push("services = ?");
                vals.push(JSON.stringify(services));
            }
            if (sets.length > 0) {
                vals.push(entityId);
                await db.query(`UPDATE laboratories SET ${sets.join(", ")} WHERE id = ?`, vals);
            }
        }
        const [nameRows] = await db.query("SELECT full_name AS fullName FROM users WHERE id = ? LIMIT 1", [numericId]);
        const finalName = nameRows[0]?.fullName ?? nameEn ?? user.fullName;
        const response = NextResponse.json({ success: true, fullName: finalName });
        setSessionCookie(response, numericId, "laboratory", finalName, user.email);
        return response;
    }
    catch (e) {
        console.error("Laboratory profile PATCH:", e);
        return NextResponse.json({ message: "Could not update profile." }, { status: 500 });
    }
}
