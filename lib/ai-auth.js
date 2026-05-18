import { getCurrentUser } from "@/lib/auth";

/** Patients use AI health tools; managers use analytics only. */
export async function requirePatientUser() {
    const user = await getCurrentUser();
    if (!user || user.role !== "patient") {
        return { user: null, error: { status: 401, message: "Patient login required." } };
    }
    return { user, error: null };
}

export async function requireManagerUser() {
    const user = await getCurrentUser();
    if (!user || user.role !== "manager") {
        return { user: null, error: { status: 401, message: "Unauthorized." } };
    }
    return { user, error: null };
}
