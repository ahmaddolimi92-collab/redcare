import { getCurrentUser } from "@/lib/auth";

export async function requirePatientUser() {
    const user = await getCurrentUser();
    if (!user || user.role !== "patient") {
        return { user: null, error: "Patient login required." };
    }
    return { user, error: null };
}

export async function requireManagerUser() {
    const user = await getCurrentUser();
    if (!user || user.role !== "manager") {
        return { user: null, error: "Unauthorized." };
    }
    return { user, error: null };
}
