import { analyzeImageWithVision } from "@/lib/openai";
import { demoOcrText, useAiDemoMode } from "@/lib/ai-demo";

const OCR_PROMPT = `Extract all visible text from this lab report image.
Return plain text only, preserving line breaks and numeric values.
Do not interpret or summarize — transcription only.`;

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export function isSupportedLabFile(mimeType) {
    if (!mimeType)
        return false;
    if (ALLOWED_IMAGE_TYPES.has(mimeType))
        return true;
    if (mimeType === "application/pdf")
        return true;
    if (mimeType.startsWith("text/"))
        return true;
    return false;
}

export async function extractTextFromLabFile(buffer, mimeType, fileName = "", language = "en") {
    if (mimeType?.startsWith("text/")) {
        return buffer.toString("utf8").trim();
    }
    if (ALLOWED_IMAGE_TYPES.has(mimeType)) {
        const base64 = buffer.toString("base64");
        const dataUrl = `data:${mimeType};base64,${base64}`;
        return analyzeImageWithVision(dataUrl, OCR_PROMPT, language);
    }
    if (mimeType === "application/pdf") {
        return extractTextFromPdf(buffer, fileName, language);
    }
    if (language === "ar") {
        throw new Error("نوع الملف غير مدعوم. ارفع JPEG أو PNG أو WebP أو PDF أو ملف نصي.");
    }
    throw new Error("Unsupported file type. Upload JPEG, PNG, WebP, PDF, or plain text.");
}

async function extractTextFromPdf(_buffer, fileName, language = "en") {
    if (useAiDemoMode()) {
        return demoOcrText(language);
    }
    if (language === "ar") {
        throw new Error(
            `تعذر استخراج النص من PDF "${fileName}". ارفع صورة واضحة (PNG/JPEG) أو الصق نص التقرير.`,
        );
    }
    throw new Error(
        `Could not extract text from PDF "${fileName}". Upload a clear photo (PNG/JPEG) or paste the report text.`,
    );
}
