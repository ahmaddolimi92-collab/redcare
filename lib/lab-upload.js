import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads", "lab-reports");
const MAX_BYTES = 8 * 1024 * 1024;

export function validateLabUpload(file) {
    if (!file || typeof file.arrayBuffer !== "function") {
        return { ok: false, message: "No file provided." };
    }
    if (file.size > MAX_BYTES) {
        return { ok: false, message: "File must be 8 MB or smaller." };
    }
    const allowed = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "application/pdf",
        "text/plain",
    ];
    if (!allowed.includes(file.type)) {
        return {
            ok: false,
            message: "Allowed types: JPEG, PNG, WebP, GIF, PDF, or plain text.",
        };
    }
    return { ok: true };
}

export async function saveLabUpload(file, userId) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = path.extname(file.name || "") || guessExtension(file.type);
    const safeName = `${userId}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}${ext}`;
    const userDir = path.join(UPLOAD_ROOT, String(userId));
    await fs.mkdir(userDir, { recursive: true });
    const absolutePath = path.join(userDir, safeName);
    await fs.writeFile(absolutePath, buffer);
    const relativePath = path.join("uploads", "lab-reports", String(userId), safeName);
    return { buffer, relativePath, absolutePath };
}

function guessExtension(mimeType) {
    if (mimeType === "image/jpeg")
        return ".jpg";
    if (mimeType === "image/png")
        return ".png";
    if (mimeType === "image/webp")
        return ".webp";
    if (mimeType === "application/pdf")
        return ".pdf";
    if (mimeType === "text/plain")
        return ".txt";
    return ".bin";
}
