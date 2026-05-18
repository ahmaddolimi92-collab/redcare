import { normalizeAiLanguage } from "@/lib/ai-language";

const MESSAGES = {
    en: {
        unauthorized: "Unauthorized.",
        patientOnly: "Smart scheduling is available for patient accounts.",
        invalidTarget: "Invalid booking target.",
        notificationConfirmation: "Appointment confirmed",
        notificationReminder: "Upcoming appointment reminder",
        crowdLow: "Low wait expected",
        crowdMedium: "Moderate wait expected",
        crowdHigh: "Peak time — longer wait likely",
        bestPick: "Best match for you",
        nearestBranch: "Nearest branch",
    },
    ar: {
        unauthorized: "غير مصرّح.",
        patientOnly: "الحجز الذكي متاح لحسابات المرضى فقط.",
        invalidTarget: "هدف الحجز غير صالح.",
        notificationConfirmation: "تم تأكيد الموعد",
        notificationReminder: "تذكير بموعد قادم",
        crowdLow: "انتظار قليل متوقع",
        crowdMedium: "انتظار متوسط متوقع",
        crowdHigh: "وقت ذروة — انتظار أطول محتمل",
        bestPick: "الأنسب لك",
        nearestBranch: "أقرب فرع",
    },
};

export function tScheduling(key, language) {
    const lang = normalizeAiLanguage(language);
    return MESSAGES[lang][key] ?? MESSAGES.en[key] ?? key;
}
