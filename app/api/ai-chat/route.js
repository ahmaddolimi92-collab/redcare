import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { chatCompletion, isOpenAiConfigured } from "@/lib/openai";
import { logAiUsage } from "@/lib/ai-analytics";
import { normalizeAiLanguage, tAi } from "@/lib/ai-language";

function requirePatient(user, language) {
    if (!user) {
        return { error: NextResponse.json({ message: tAi("unauthorized", language) }, { status: 401 }) };
    }
    if (user.role !== "patient") {
        return {
            error: NextResponse.json({ message: tAi("patientOnlyChat", language) }, { status: 403 }),
        };
    }
    return { user };
}

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const language = normalizeAiLanguage(searchParams.get("language"));
    const user = await getCurrentUser();
    const auth = requirePatient(user, language);
    if (auth.error)
        return auth.error;

    const sessionId = searchParams.get("sessionId");

    try {
        if (sessionId) {
            const [rows] = await db.query(
                `SELECT id, session_id AS sessionId, role, message, created_at AS createdAt
         FROM ai_chats
         WHERE user_id = ? AND session_id = ?
         ORDER BY created_at ASC`,
                [auth.user.id, sessionId],
            );
            return NextResponse.json({ sessionId, messages: rows, language });
        }

        const [sessions] = await db.query(
            `SELECT session_id AS sessionId,
              MIN(created_at) AS startedAt,
              MAX(created_at) AS updatedAt,
              SUBSTRING(MAX(CASE WHEN role = 'user' THEN message END), 1, 80) AS preview
       FROM ai_chats
       WHERE user_id = ?
       GROUP BY session_id
       ORDER BY updatedAt DESC
       LIMIT 30`,
            [auth.user.id],
        );
        return NextResponse.json({ sessions, language });
    }
    catch (error) {
        console.error("AI chat history failed:", error);
        return NextResponse.json({ sessions: [], messages: [], language });
    }
}

export async function POST(request) {
    const body = await request.json();
    const language = normalizeAiLanguage(body.language);
    const user = await getCurrentUser();
    const auth = requirePatient(user, language);
    if (auth.error)
        return auth.error;

    if (!isOpenAiConfigured()) {
        return NextResponse.json({ message: tAi("serviceNotConfigured", language) }, { status: 503 });
    }

    const message = body.message?.trim();
    let sessionId = body.sessionId?.trim();

    if (!message) {
        return NextResponse.json({ message: tAi("messageRequired", language) }, { status: 400 });
    }
    if (message.length > 4000) {
        return NextResponse.json({ message: tAi("messageTooLong", language) }, { status: 400 });
    }

    if (!sessionId) {
        sessionId = crypto.randomUUID();
    }

    let historyMessages = [];
    try {
        const [historyRows] = await db.query(
            `SELECT role, message AS content
       FROM ai_chats
       WHERE user_id = ? AND session_id = ?
       ORDER BY created_at ASC
       LIMIT 20`,
            [auth.user.id, sessionId],
        );
        historyMessages = historyRows.map((row) => ({
            role: row.role === "assistant" ? "assistant" : "user",
            content: row.content,
        }));
    }
    catch {
        // Continue without history when database is unavailable.
    }

    try {
        const reply = await chatCompletion([...historyMessages, { role: "user", content: message }], {
            language,
        });

        try {
            await db.query(
                `INSERT INTO ai_chats (user_id, session_id, role, message) VALUES (?, ?, 'user', ?)`,
                [auth.user.id, sessionId, message],
            );
            await db.query(
                `INSERT INTO ai_chats (user_id, session_id, role, message) VALUES (?, ?, 'assistant', ?)`,
                [auth.user.id, sessionId, reply],
            );
            await logAiUsage(auth.user.id, "chatbot");
        }
        catch (dbError) {
            console.warn("AI chat reply sent but not saved to database:", dbError);
        }

        return NextResponse.json({
            sessionId,
            reply,
            language,
        });
    }
    catch (error) {
        console.error("AI chat failed:", error);
        return NextResponse.json({ message: tAi("chatFailed", language) }, { status: 500 });
    }
}
