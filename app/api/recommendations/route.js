import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { chatCompletion, isOpenAiConfigured, isUsingAiDemo } from "@/lib/openai";
import { demoRecommendationsJson } from "@/lib/ai-demo";
import { logAiUsage } from "@/lib/ai-analytics";
import { getRecommendationsPrompt, normalizeAiLanguage, tAi } from "@/lib/ai-language";

function requirePatient(user, language) {
    if (!user) {
        return { error: NextResponse.json({ message: tAi("unauthorized", language) }, { status: 401 }) };
    }
    if (user.role !== "patient") {
        return {
            error: NextResponse.json({ message: tAi("patientOnlyInsights", language) }, { status: 403 }),
        };
    }
    return { user };
}

function readLanguageFromRequest(request, bodyLanguage) {
    const { searchParams } = new URL(request.url);
    return normalizeAiLanguage(bodyLanguage ?? searchParams.get("language"));
}

export async function GET(request) {
    const language = readLanguageFromRequest(request);
    const user = await getCurrentUser();
    const auth = requirePatient(user, language);
    if (auth.error)
        return auth.error;

    try {
        const [rows] = await db.query(
            `SELECT id, summary, recommendations_json AS recommendationsJson, created_at AS createdAt
       FROM health_recommendations
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 10`,
            [auth.user.id],
        );
        return NextResponse.json(rows);
    }
    catch {
        return NextResponse.json([]);
    }
}

export async function POST(request) {
    let body = {};
    try {
        body = await request.json();
    }
    catch {
        body = {};
    }
    const language = readLanguageFromRequest(request, body.language);
    const user = await getCurrentUser();
    const auth = requirePatient(user, language);
    if (auth.error)
        return auth.error;

    if (!isOpenAiConfigured()) {
        return NextResponse.json({ message: tAi("serviceNotConfigured", language) }, { status: 503 });
    }

    try {
        const [labRows] = await db.query(
            `SELECT summary, analysis_json AS analysisJson, created_at AS createdAt
       FROM lab_analyses
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 5`,
            [auth.user.id],
        );

        const labContext =
            labRows.length > 0
                ? labRows
                      .map(
                          (row, index) =>
                              `Report ${index + 1} (${row.createdAt}): ${row.summary}\n${JSON.stringify(row.analysisJson)}`,
                      )
                      .join("\n\n")
                : tAi("noLabHistory", language);

        let recommendationsJson;
        if (isUsingAiDemo()) {
            recommendationsJson = demoRecommendationsJson(language);
        }
        else {
            const raw = await chatCompletion(
                [
                    {
                        role: "user",
                        content: `${getRecommendationsPrompt(language)}\n\nLab history:\n${labContext}`,
                    },
                ],
                { jsonMode: true, language },
            );
            try {
                recommendationsJson = JSON.parse(raw);
            }
            catch {
                recommendationsJson = { summary: raw, insights: [] };
            }
        }

        const summary = recommendationsJson.summary || tAi("insightsDefaultSummary", language);

        let insertId = null;
        try {
            const [result] = await db.query(
                `INSERT INTO health_recommendations (user_id, recommendations_json, summary) VALUES (?, ?, ?)`,
                [auth.user.id, JSON.stringify(recommendationsJson), summary],
            );
            insertId = result.insertId;
            await logAiUsage(auth.user.id, "health_insights");
        }
        catch (dbError) {
            console.warn("Recommendations generated but not saved to database:", dbError);
        }

        return NextResponse.json({
            id: insertId,
            summary,
            recommendations: recommendationsJson,
            language,
        });
    }
    catch (error) {
        console.error("Recommendations failed:", error);
        return NextResponse.json({ message: tAi("insightsFailed", language) }, { status: 500 });
    }
}
