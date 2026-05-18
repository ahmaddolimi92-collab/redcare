/** Central registry for MedCare AI tools — single source of truth. */

export const AI_SYSTEM_HREF = "/ai";

export const AI_TOOLS = [
    {
        id: "chat",
        href: "/ai/chat",
        legacyHref: "/ai-chat",
        labelKey: "nav.ai_chat",
        descKey: "ai.hub.chat_desc",
        feature: "chatbot",
        icon: "Bot",
    },
    {
        id: "lab",
        href: "/ai/lab",
        legacyHref: "/lab-analyzer",
        labelKey: "nav.lab_analyzer",
        descKey: "ai.hub.lab_desc",
        feature: "lab_analyzer",
        icon: "FileUp",
    },
    {
        id: "insights",
        href: "/ai/insights",
        legacyHref: "/health-insights",
        labelKey: "nav.health_insights",
        descKey: "ai.hub.insights_desc",
        feature: "health_insights",
        icon: "Lightbulb",
    },
    {
        id: "symptoms",
        href: "/ai/symptoms",
        legacyHref: "/symptom-checker",
        labelKey: "nav.symptom_checker",
        descKey: "ai.hub.symptoms_desc",
        feature: "symptom_checker",
        icon: "Stethoscope",
    },
];

export function getAiToolById(id) {
    return AI_TOOLS.find((tool) => tool.id === id) ?? null;
}

export function getAiToolByPath(pathname) {
    if (!pathname) return null;
    return (
        AI_TOOLS.find((tool) => pathname === tool.href || pathname === tool.legacyHref) ?? null
    );
}

export function isAiSystemPath(pathname) {
    if (!pathname) return false;
    if (pathname === AI_SYSTEM_HREF) return true;
    return AI_TOOLS.some(
        (tool) => pathname === tool.href || pathname === tool.legacyHref || pathname.startsWith(`${AI_SYSTEM_HREF}/`),
    );
}

/** Prefer canonical /ai/* hrefs in new UI. */
export function getAiToolHref(tool, preferCanonical = true) {
    return preferCanonical ? tool.href : tool.legacyHref;
}
