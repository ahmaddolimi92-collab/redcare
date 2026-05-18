/**
 * MedCare global AI system — re-exports registry and shared runtime helpers.
 */
export {
    AI_SYSTEM_HREF,
    AI_TOOLS,
    getAiToolById,
    getAiToolByPath,
    getAiToolHref,
    isAiSystemPath,
} from "@/lib/ai-registry";

export { isOpenAiConfigured, isUsingAiDemo, chatCompletion } from "@/lib/openai";
export { normalizeAiLanguage, tAi } from "@/lib/ai-language";
export { logAiUsage } from "@/lib/ai-analytics";
