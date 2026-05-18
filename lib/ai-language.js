export function normalizeAiLanguage(value) {
    const lang = String(value ?? "en").toLowerCase().trim();
    return lang === "ar" || lang.startsWith("ar") ? "ar" : "en";
}

function localeInstruction(language) {
    return normalizeAiLanguage(language) === "ar"
        ? "Write every string value in Modern Standard Arabic (العربية). Keep medical test names clear in Arabic or common transliteration."
        : "Write every string value in English.";
}

const AI_MESSAGES = {
    en: {
        unauthorized: "Unauthorized.",
        patientOnlyChat: "AI chat is available for patient accounts.",
        patientOnlyLab: "Lab analyzer is available for patient accounts.",
        patientOnlyInsights: "Health insights are available for patient accounts.",
        messageRequired: "Message is required.",
        messageTooLong: "Message is too long.",
        chatFailed: "Failed to process chat message.",
        serviceNotConfigured:
            "AI service is not configured. Add OPENAI_API_KEY to your environment.",
        labFailed: "Failed to analyze lab report.",
        labNeedInput: "Upload a lab report file or paste report text (min 10 characters).",
        insightsFailed: "Failed to generate recommendations.",
        insightsDefaultSummary: "Personalized educational insights based on your available health data.",
        noLabHistory: "No prior lab analyses on file. Provide general preventive wellness education.",
        ocrFailed: "OCR failed.",
        symptomPatientOnly: "Symptom checker is available for patient accounts.",
        symptomsRequired: "Please describe your symptoms.",
        symptomsTooShort: "Please enter at least 3 characters of symptoms.",
        symptomCheckFailed: "Could not analyze symptoms.",
    },
    ar: {
        unauthorized: "غير مصرّح.",
        patientOnlyChat: "المحادثة الذكية متاحة لحسابات المرضى فقط.",
        patientOnlyLab: "محلل التحاليل متاح لحسابات المرضى فقط.",
        patientOnlyInsights: "النصائح الصحية متاحة لحسابات المرضى فقط.",
        messageRequired: "الرسالة مطلوبة.",
        messageTooLong: "الرسالة طويلة جدًا.",
        chatFailed: "تعذّرت معالجة الرسالة.",
        serviceNotConfigured:
            "خدمة الذكاء الاصطناعي غير مُعدّة. أضِف OPENAI_API_KEY إلى ملف البيئة.",
        labFailed: "فشل تحليل التقرير.",
        labNeedInput: "ارفع ملف التقرير أو الصق النص (10 أحرف على الأقل).",
        insightsFailed: "تعذّر إنشاء النصائح.",
        insightsDefaultSummary: "نصائح تثقيفية مخصصة بناءً على بياناتك الصحية المتاحة.",
        noLabHistory: "لا توجد تحليلات مختبر سابقة. قدّم إرشادًا وقائيًا عامًا.",
        ocrFailed: "فشل استخراج النص.",
        symptomPatientOnly: "فاحص الأعراض متاح لحسابات المرضى فقط.",
        symptomsRequired: "يرجى وصف الأعراض.",
        symptomsTooShort: "أدخل 3 أحرف على الأقل من الأعراض.",
        symptomCheckFailed: "تعذر تحليل الأعراض.",
    },
};

export function tAi(key, language) {
    const lang = normalizeAiLanguage(language);
    return AI_MESSAGES[lang][key] ?? AI_MESSAGES.en[key] ?? key;
}

export function getLabAnalysisPrompt(language) {
    return `Analyze this lab report text for a patient-facing educational summary.
${localeInstruction(language)}
Return valid JSON with this shape:
{
  "summary": "short overview",
  "abnormalValues": [{"name": "...", "value": "...", "status": "high|low|abnormal", "explanation": "..."}],
  "normalHighlights": ["..."],
  "followUpSuggestions": ["general wellness steps only, no diagnosis"],
  "disclaimer": "educational only"
}
Highlight abnormal values when present. Do not diagnose diseases.`;
}

export function getRecommendationsPrompt(language) {
    return `Based on the patient's lab history below, provide personalized EDUCATIONAL health insights only.
${localeInstruction(language)}
Return valid JSON:
{
  "summary": "brief overview",
  "insights": [{"title": "...", "detail": "...", "category": "nutrition|activity|follow-up|general"}],
  "disclaimer": "not a diagnosis"
}
Never diagnose conditions. Suggest seeing healthcare providers for clinical decisions.`;
}

export function getChatLocaleInstruction(language) {
    return normalizeAiLanguage(language) === "ar"
        ? "Always respond in Modern Standard Arabic (العربية)."
        : "Always respond in English.";
}
