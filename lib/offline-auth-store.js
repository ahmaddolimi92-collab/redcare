import { promises as fs } from "fs";
import path from "path";
const dataDir = path.join(process.cwd(), "data");
const usersFilePath = path.join(dataDir, "offline-users.json");
async function ensureStore() {
    await fs.mkdir(dataDir, { recursive: true });
    try {
        await fs.access(usersFilePath);
    }
    catch {
        await fs.writeFile(usersFilePath, "[]", "utf8");
    }
}
async function readUsers() {
    await ensureStore();
    try {
        const raw = await fs.readFile(usersFilePath, "utf8");
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}
async function writeUsers(users) {
    await ensureStore();
    await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), "utf8");
}
export async function findOfflineUserByEmail(email) {
    const users = await readUsers();
    return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
}
export async function findOfflineUserById(userId) {
    const users = await readUsers();
    return users.find((user) => user.id === userId) ?? null;
}
export async function listOfflineUsers() {
    const users = await readUsers();
    return users
        .slice()
        .sort((a, b) => Date.parse(b.createdAt ?? 0) - Date.parse(a.createdAt ?? 0));
}
/** Removes one user by email (case-insensitive). Used when re-registering the same email into MySQL. */
export async function removeOfflineUserByEmail(email) {
    const users = await readUsers();
    const normalized = email.trim().toLowerCase();
    const next = users.filter((user) => user.email.toLowerCase() !== normalized);
    if (next.length === users.length)
        return false;
    await writeUsers(next);
    return true;
}
export async function updateOfflineUserById(userId, updates) {
    const users = await readUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1)
        return false;
    if (updates.fullName != null)
        users[idx].fullName = String(updates.fullName).trim();
    if (updates.passwordHash != null)
        users[idx].passwordHash = updates.passwordHash;
    await writeUsers(users);
    return true;
}
export async function addOfflineUser(user) {
    const users = await readUsers();
    const normalizedEmail = user.email.toLowerCase();
    if (users.some((item) => item.email.toLowerCase() === normalizedEmail)) {
        return { success: false, reason: "duplicate" };
    }
    const nextId = users.length === 0 ? -1 : Math.min(...users.map((item) => item.id)) - 1;
    const newUser = {
        id: nextId,
        fullName: user.fullName,
        email: normalizedEmail,
        passwordHash: user.passwordHash,
        role: user.role,
        createdAt: new Date().toISOString(),
    };
    if (user.providerEntityId != null && ["doctor", "clinic", "hospital", "laboratory"].includes(user.role)) {
        newUser.providerEntityId = user.providerEntityId;
        newUser.providerRole = user.role;
    }
    users.push(newUser);
    await writeUsers(users);
    return { success: true, user: newUser };
}
