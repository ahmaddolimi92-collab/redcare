import { normalizeAiLanguage } from "@/lib/ai-language";

export function getSymptomCheckPrompt(language) {
    const lang = normalizeAiLanguage(language);
    const localeInstruction =
        lang === "ar"
            ? "اكتب كل النصوص بالعربية الفصحى المبسطة."
            : "Write all text values in English.";

    return `You are a preliminary symptom triage assistant for a healthcare platform.
${localeInstruction}
The user describes symptoms. Provide EDUCATIONAL guidance only — NOT a definitive diagnosis.
Return valid JSON:
{
  "summary": "brief overview",
  "possibleCauses": [{"name": "...", "likelihood": "low|medium|high", "explanation": "..."}],
  "suggestedSpecialty": "e.g. General Medicine, Neurology",
  "labTestsSuggested": true,
  "recommendedTests": ["..."],
  "urgency": "routine|soon|urgent",
  "whenToSeekCare": "when to see a doctor urgently",
  "disclaimer": "not a diagnosis"
}
Rules:
- List 2-4 general possibilities with likelihood, not definitive diagnosis.
- Suggest the most appropriate medical specialty to start with.
- Indicate if routine lab tests might help a doctor (boolean + list).
- If red-flag symptoms (chest pain, severe breathlessness, confusion, etc.) suggest urgent care.
- Always tell user to consult a licensed healthcare provider.`;
}
