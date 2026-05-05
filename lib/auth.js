import crypto from "crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
const SESSION_COOKIE_NAME = "medcare_session";
const SESSION_AGE_SECONDS = 60 * 60 * 24 * 7;
function getSessionSecret() {
    return process.env.AUTH_SECRET ?? "dev-medcare-auth-secret-change-this";
}
function base64UrlEncode(value) {
    return Buffer.from(value).toString("base64url");
}
function base64UrlDecode(value) {
    return Buffer.from(value, "base64url").toString("utf8");
}
function sign(value) {
    return crypto.createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}
export function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}
export function verifyPassword(password, storedHash) {
    const [salt, originalHash] = storedHash.split(":");
    if (!salt || !originalHash)
        return false;
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(originalHash, "hex"));
}
export function verifyPasswordFlexible(inputPassword, storedValue) {
    const password = inputPassword.trim();
    const stored = String(storedValue ?? "").trim();
    if (!stored)
        return false;
    try {
        if (verifyPassword(password, stored))
            return true;
    }
    catch {
        // Fall back to plain text compare for legacy/dev records.
    }
    return password === stored;
}
export function createSessionToken(userId, role, profile) {
    const payload = {
        userId,
        role,
        fullName: profile?.fullName,
        email: profile?.email,
        exp: Math.floor(Date.now() / 1000) + SESSION_AGE_SECONDS,
    };
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));
    const signature = sign(encodedPayload);
    return `${encodedPayload}.${signature}`;
}
function verifySessionToken(token) {
    const [encodedPayload, signature] = token.split(".");
    if (!encodedPayload || !signature)
        return null;
    const expectedSignature = sign(encodedPayload);
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
        return null;
    }
    try {
        const payload = JSON.parse(base64UrlDecode(encodedPayload));
        if (payload.exp < Math.floor(Date.now() / 1000))
            return null;
        return payload;
    }
    catch {
        return null;
    }
}
export function getSessionCookieName() {
    return SESSION_COOKIE_NAME;
}
export async function getCurrentUser() {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token)
        return null;
    const payload = verifySessionToken(token);
    if (!payload)
        return null;
    try {
        const [rows] = await db.query(`SELECT id, full_name AS fullName, email, role
       FROM users
       WHERE id = ?`, [payload.userId]);
        if (rows[0])
            return rows[0];
    }
    catch {
        // Fall back to token payload when DB is unavailable.
    }
    if (payload.fullName && payload.email) {
        return {
            id: payload.userId,
            fullName: payload.fullName,
            email: payload.email,
            role: payload.role,
        };
    }
    return null;
}
