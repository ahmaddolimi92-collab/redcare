import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSessionToken, getSessionCookieName, verifyPasswordFlexible } from "@/lib/auth";
import { findOfflineUserByEmail } from "@/lib/offline-auth-store";
const fallbackAccounts = [
    { id: -1, fullName: "Platform Manager", email: "manager@medcare.com", password: "Admin@123", role: "manager" },
    { id: -2, fullName: "Patient Demo", email: "patient@medcare.com", password: "Patient@123", role: "patient" },
    { id: -3, fullName: "Doctor Demo", email: "doctor@medcare.com", password: "Doctor@123", role: "doctor" },
    { id: -4, fullName: "Clinic Demo", email: "clinic@medcare.com", password: "Clinic@123", role: "clinic" },
    { id: -5, fullName: "Hospital Demo", email: "hospital@medcare.com", password: "Hospital@123", role: "hospital" },
    { id: -6, fullName: "Laboratory Demo", email: "laboratory@medcare.com", password: "Laboratory@123", role: "laboratory" },
];
export async function POST(request) {
    try {
        const body = (await request.json());
        const email = body.email?.trim().toLowerCase();
        const password = body.password ?? "";
        const selectedRole = body.role && body.role !== "auto" ? body.role : undefined;
        if (!email || !password) {
            return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
        }
        let authenticatedUser = null;
        try {
            const [rows] = await db.query(`SELECT id, full_name AS fullName, email, password_hash AS passwordHash, role
         FROM users
         WHERE email = ?
         LIMIT 1`, [email]);
            const user = rows[0];
            if (user && verifyPasswordFlexible(password, user.passwordHash)) {
                authenticatedUser = {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                };
            }
        }
        catch {
            // Ignore DB failure and try offline sources.
        }
        if (!authenticatedUser) {
            const offlineUser = await findOfflineUserByEmail(email);
            if (offlineUser && verifyPasswordFlexible(password, offlineUser.passwordHash)) {
                authenticatedUser = {
                    id: offlineUser.id,
                    fullName: offlineUser.fullName,
                    email: offlineUser.email,
                    role: offlineUser.role,
                };
            }
        }
        if (!authenticatedUser) {
            const fallback = fallbackAccounts.find((account) => account.email === email && account.password === password.trim());
            if (fallback) {
                authenticatedUser = {
                    id: fallback.id,
                    fullName: fallback.fullName,
                    email: fallback.email,
                    role: fallback.role,
                };
            }
        }
        if (!authenticatedUser) {
            return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
        }
        if (selectedRole && authenticatedUser.role !== selectedRole) {
            return NextResponse.json({ message: "This account is not registered as selected role." }, { status: 403 });
        }
        const token = createSessionToken(authenticatedUser.id, authenticatedUser.role, {
            fullName: authenticatedUser.fullName,
            email: authenticatedUser.email,
        });
        const response = NextResponse.json({
            id: authenticatedUser.id,
            fullName: authenticatedUser.fullName,
            email: authenticatedUser.email,
            role: authenticatedUser.role,
        });
        response.cookies.set(getSessionCookieName(), token, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });
        return response;
    }
    catch (error) {
        console.error("Login failed:", error);
        return NextResponse.json({ message: "Login failed." }, { status: 500 });
    }
}
