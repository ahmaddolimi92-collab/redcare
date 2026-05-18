import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { chatCompletion, isOpenAiConfigured, isUsingAiDemo } from "@/lib/openai";
import { demoLabAnalysisJson } from "@/lib/ai-demo";
import { extractTextFromLabFile } from "@/lib/ocr";
import { saveLabUpload, validateLabUpload } from "@/lib/lab-upload";
import { logAiUsage } from "@/lib/ai-analytics";
import { getLabAnalysisPrompt, normalizeAiLanguage, tAi } from "@/lib/ai-language";

function requirePatient(user, language) {
    if (!user) {
        return { error: NextResponse.json({ message: tAi("unauthorized", language) }, { status: 401 }) };
    }
    if (user.role !== "patient") {
        return {
            error: NextResponse.json({ message: tAi("patientOnlyLab", language) }, { status: 403 }),
        };
    }
    return { user };
}

export async function GET(request) {
    const language = normalizeAiLanguage(new URL(request.url).searchParams.get("language"));
    const user = await getCurrentUser();
    const auth = requirePatient(user, language);
    if (auth.error)
        return auth.error;

    try {
        const [rows] = await db.query(
            `SELECT id, file_name AS fileName, summary, analysis_json AS analysisJson, created_at AS createdAt
       FROM lab_analyses
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 20`,
            [auth.user.id],
        );
        return NextResponse.json(rows);
    }
    catch {
        return NextResponse.json([]);
    }
}

export async function POST(request) {
    const formData = await request.formData();
    const language = normalizeAiLanguage(formData.get("language"));
    const user = await getCurrentUser();
    const auth = requirePatient(user, language);
    if (auth.error)
        return auth.error;

    if (!isOpenAiConfigured()) {
        return NextResponse.json({ message: tAi("serviceNotConfigured", language) }, { status: 503 });
    }

    const file = formData.get("file");
    const pastedText = formData.get("text")?.toString()?.trim() ?? "";

    let extractedText = pastedText;
    let fileName = null;
    let filePath = null;
    let mimeType = null;

    if (file && typeof file === "object" && "arrayBuffer" in file) {
        const validation = validateLabUpload(file);
        if (!validation.ok) {
            return NextResponse.json({ message: validation.message }, { status: 400 });
        }
        mimeType = file.type;
        fileName = file.name;
        const saved = await saveLabUpload(file, auth.user.id);
        filePath = saved.relativePath;
        try {
            extractedText = await extractTextFromLabFile(saved.buffer, mimeType, fileName, language);
        }
        catch (error) {
            return NextResponse.json(
                { message: error instanceof Error ? error.message : tAi("ocrFailed", language) },
                { status: 400 },
            );
        }
    }

    if (!extractedText || extractedText.length < 10) {
        return NextResponse.json({ message: tAi("labNeedInput", language) }, { status: 400 });
    }

    try {
        let analysisJson;
        if (isUsingAiDemo()) {
            analysisJson = demoLabAnalysisJson(language);
        }
        else {
            const rawAnalysis = await chatCompletion(
                [
                    {
                        role: "user",
                        content: `${getLabAnalysisPrompt(language)}\n\nLab report text:\n${extractedText.slice(0, 12000)}`,
                    },
                ],
                { jsonMode: true, language },
            );
            try {
                analysisJson = JSON.parse(rawAnalysis);
            }
            catch {
                analysisJson = { summary: rawAnalysis, abnormalValues: [], followUpSuggestions: [] };
            }
        }

        const summary =
            analysisJson.summary ||
            (language === "ar"
                ? "تم تحليل التقرير. راجع التفاصيل أدناه واستشر طبيبك للتفسير السريري."
                : "Lab report analyzed. Review details below and consult your doctor for clinical interpretation.");

        let insertId = null;
        let savedToDatabase = false;
        try {
            const [result] = await db.query(
                `INSERT INTO lab_analyses (user_id, file_name, file_path, mime_type, extracted_text, analysis_json, summary)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    auth.user.id,
                    fileName,
                    filePath,
                    mimeType,
                    extractedText.slice(0, 50000),
                    JSON.stringify(analysisJson),
                    summary,
                ],
            );
            insertId = result.insertId;
            savedToDatabase = true;
            await logAiUsage(auth.user.id, "lab_analyzer");
        }
        catch (dbError) {
            console.warn("Lab analysis saved in memory only (database unavailable):", dbError);
        }

        return NextResponse.json({
            id: insertId,
            summary,
            analysis: analysisJson,
            extractedTextPreview: extractedText.slice(0, 500),
            savedToDatabase,
            language,
        });
    }
    catch (error) {
        console.error("Lab analysis failed:", error);
        const message =
            error instanceof Error && error.message.includes("OPENAI")
                ? tAi("serviceNotConfigured", language)
                : tAi("labFailed", language);
        return NextResponse.json({ message }, { status: 500 });
    }
}
