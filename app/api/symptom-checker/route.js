import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { chatCompletion, isOpenAiConfigured, isUsingAiDemo } from "@/lib/openai";
import { demoSymptomCheckJson } from "@/lib/ai-demo";
import { getSymptomCheckPrompt } from "@/lib/symptom-checker-prompt";
import { normalizeAiLanguage, tAi } from "@/lib/ai-language";
import { logAiUsage } from "@/lib/ai-analytics";

export async function GET(request) {
    const language = normalizeAiLanguage(new URL(request.url).searchParams.get("language"));
    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ message: tAi("unauthorized", language) }, { status: 401 });
    }

    try {
        const [rows] = await db.query(
            `SELECT id, symptoms_text AS symptomsText, summary, result_json AS resultJson, created_at AS createdAt
       FROM symptom_checks
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 10`,
            [user.id],
        );
        return NextResponse.json(rows);
    }
    catch {
        return NextResponse.json([]);
    }
}

export async function POST(request) {
    const body = await request.json();
    const language = normalizeAiLanguage(body.language);
    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json({ message: tAi("unauthorized", language) }, { status: 401 });
    }
    if (user.role !== "patient") {
        return NextResponse.json({ message: tAi("symptomPatientOnly", language) }, { status: 403 });
    }
    if (!isOpenAiConfigured()) {
        return NextResponse.json({ message: tAi("serviceNotConfigured", language) }, { status: 503 });
    }

    const symptoms = body.symptoms?.trim() ?? "";
    if (!symptoms) {
        return NextResponse.json({ message: tAi("symptomsRequired", language) }, { status: 400 });
    }
    if (symptoms.length < 3) {
        return NextResponse.json({ message: tAi("symptomsTooShort", language) }, { status: 400 });
    }
    if (symptoms.length > 2000) {
        return NextResponse.json({ message: tAi("messageTooLong", language) }, { status: 400 });
    }

    try {
        let resultJson;
        if (isUsingAiDemo()) {
            resultJson = demoSymptomCheckJson(symptoms, language);
        }
        else {
            const raw = await chatCompletion(
                [
                    {
                        role: "user",
                        content: `${getSymptomCheckPrompt(language)}\n\nSymptoms:\n${symptoms}`,
                    },
                ],
                { jsonMode: true, language },
            );
            try {
                resultJson = JSON.parse(raw);
            }
            catch {
                resultJson = { summary: raw, possibleCauses: [], labTestsSuggested: false };
            }
        }

        const summary =
            resultJson.summary ||
            (language === "ar"
                ? "تمت مراجعة الأعراض تثقيفيًا. استشر طبيبًا للتقييم السريري."
                : "Symptoms reviewed for educational guidance. See a clinician for clinical assessment.");

        try {
            await db.query(
                `INSERT INTO symptom_checks (user_id, symptoms_text, result_json, summary) VALUES (?, ?, ?, ?)`,
                [user.id, symptoms, JSON.stringify(resultJson), summary],
            );
            await logAiUsage(user.id, "symptom_checker");
        }
        catch {
            // Return result even if DB save fails.
        }

        return NextResponse.json({
            summary,
            result: resultJson,
            language,
        });
    }
    catch (error) {
        console.error("Symptom check failed:", error);
        return NextResponse.json({ message: tAi("symptomCheckFailed", language) }, { status: 500 });
    }
}
