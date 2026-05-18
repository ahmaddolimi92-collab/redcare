import { demoChatReply, demoLabAnalysisJson, useAiDemoMode } from "@/lib/ai-demo";
import { getChatLocaleInstruction, normalizeAiLanguage } from "@/lib/ai-language";

const DEFAULT_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const MEDICAL_SYSTEM_PROMPT = `You are MedCare AI Assistant, a helpful healthcare education assistant for a medical platform.
You may explain lab tests, general health topics, and wellness guidance in simple language.
Rules:
- Never claim to diagnose diseases or prescribe treatment.
- Always encourage users to consult licensed healthcare professionals for medical decisions.
- If unsure, say you are not certain and suggest professional evaluation.
- Keep answers concise, structured, and empathetic.`;

export function isOpenAiConfigured() {
    return Boolean(process.env.OPENAI_API_KEY?.trim()) || useAiDemoMode();
}

export function isUsingAiDemo() {
    return useAiDemoMode();
}

export async function chatCompletion(messages, options = {}) {
    const language = normalizeAiLanguage(options.language);
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (useAiDemoMode()) {
        if (options.jsonMode) {
            return JSON.stringify(demoLabAnalysisJson(language));
        }
        return demoChatReply(lastUser?.content ?? "", language);
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("OPENAI_API_KEY is not configured.");
    }
    const systemPrompt = `${options.systemPrompt || MEDICAL_SYSTEM_PROMPT}\n${getChatLocaleInstruction(language)}`;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: options.model || DEFAULT_MODEL,
            temperature: options.temperature ?? 0.4,
            max_tokens: options.maxTokens ?? 1200,
            messages: [
                { role: "system", content: systemPrompt },
                ...messages,
            ],
            ...(options.jsonMode ? { response_format: { type: "json_object" } } : {}),
        }),
    });
    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`OpenAI request failed (${response.status}): ${errorBody.slice(0, 300)}`);
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
        throw new Error("OpenAI returned an empty response.");
    }
    return content.trim();
}

export async function analyzeImageWithVision(base64DataUrl, prompt, language = "en") {
    if (useAiDemoMode()) {
        const { demoOcrText } = await import("@/lib/ai-demo");
        return demoOcrText(normalizeAiLanguage(language));
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("OPENAI_API_KEY is not configured.");
    }
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: process.env.OPENAI_VISION_MODEL || DEFAULT_MODEL,
            temperature: 0.2,
            max_tokens: 2000,
            messages: [
                {
                    role: "system",
                    content: MEDICAL_SYSTEM_PROMPT,
                },
                {
                    role: "user",
                    content: [
                        { type: "text", text: prompt },
                        { type: "image_url", image_url: { url: base64DataUrl } },
                    ],
                },
            ],
        }),
    });
    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`OpenAI vision failed (${response.status}): ${errorBody.slice(0, 300)}`);
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
        throw new Error("OpenAI vision returned an empty response.");
    }
    return content.trim();
}

export { MEDICAL_SYSTEM_PROMPT };
