import { createBookingNotification } from "@/lib/smart-scheduling";
import { normalizeAiLanguage } from "@/lib/ai-language";
import { tScheduling } from "@/lib/scheduling-messages";

export async function notifyBookingConfirmed(userId, appointmentAt, targetName, language = "en") {
    const lang = normalizeAiLanguage(language);
    const locale = lang === "ar" ? "ar" : "en-US";
    const when = new Date(appointmentAt).toLocaleString(locale);
    const title = tScheduling("notificationConfirmation", lang);
    const message =
        lang === "ar"
            ? `تم حجز موعدك مع ${targetName} في ${when}.`
            : `Your appointment with ${targetName} is booked for ${when}.`;

    await createBookingNotification(userId, {
        type: "confirmation",
        title,
        message,
    });

    const reminderAt = new Date(appointmentAt);
    reminderAt.setHours(reminderAt.getHours() - 24);
    if (reminderAt > new Date()) {
        const reminderTitle = tScheduling("notificationReminder", lang);
        const reminderMessage =
            lang === "ar"
                ? `تذكير: لديك موعد غدًا مع ${targetName} — ${when}`
                : `Reminder: you have an appointment with ${targetName} — ${when}`;
        await createBookingNotification(userId, {
            type: "reminder",
            title: reminderTitle,
            message: reminderMessage,
            scheduledFor: reminderAt,
        });
    }
}

export async function notifyCrowdAlert(userId, message, language = "en") {
    await createBookingNotification(userId, {
        type: "crowd_alert",
        title: tScheduling("crowdHigh", language),
        message,
    });
}
