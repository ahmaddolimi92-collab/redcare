export function useAiDemoMode() {
    if (process.env.OPENAI_API_KEY?.trim()) {
        return false;
    }
    if (process.env.AI_DEMO_MODE === "false") {
        return false;
    }
    return process.env.AI_DEMO_MODE === "true" || process.env.NODE_ENV !== "production";
}

const DEMO_NOTE = {
    en: "[Demo mode — add OPENAI_API_KEY in .env.local for full AI responses.]",
    ar: "[وضع تجريبي — أضِف OPENAI_API_KEY في .env.local للردود الكاملة.]",
};

export function demoChatReply(userMessage, language = "en") {
    const lang = language === "ar" ? "ar" : "en";
    const text = userMessage.toLowerCase();
    const note = DEMO_NOTE[lang];

    if (text.includes("glucose") || text.includes("سكر") || text.includes("جلوكوز")) {
        if (lang === "ar") {
            return (
                "فحص السكر يقيس مستوى الجلوكوز في الدم. تُقارن قيم الصيام غالبًا بالنطاق المرجعي في تقريرك. " +
                "هذا تثقيف عام فقط — طبيبك يفسّر النتائج وفق حالتك الصحية. " +
                note
            );
        }
        return (
            "Glucose tests measure blood sugar. Fasting values are often compared to lab reference ranges on your report. " +
            "This is general education only — your doctor should interpret results in context of your health. " +
            note
        );
    }
    if (text.includes("hemoglobin") || text.includes("هيموغلوبين") || text.includes("hb")) {
        if (lang === "ar") {
            return (
                "الهيموغلوبين يعكس قدرة الدم على حمل الأكسجين. الارتفاع أو الانخفاض قد يكون له أسباب متعددة؛ " +
                "الطبيب فقط يربط ذلك بالأعراض والفحوصات الأخرى. " +
                note
            );
        }
        return (
            "Hemoglobin reflects oxygen-carrying capacity in blood. Low or high values may have many causes; " +
            "only a clinician can relate them to symptoms and other tests. " +
            note
        );
    }
    if (lang === "ar") {
        return (
            "شكرًا لسؤالك. في الوضع التجريبي يمكنني مشاركة إرشاد عام: تغذية متوازنة، شرب ماء كافٍ، فحوصات دورية، " +
            "ومناقشة أي تقرير مختبر مع طبيبك. هذا ليس تشخيصًا. " +
            note
        );
    }
    return (
        "Thank you for your question. In demo mode I can share general wellness education: " +
        "follow a balanced diet, stay hydrated, get regular check-ups, and discuss any lab report with your healthcare provider. " +
        "This is not a diagnosis. " +
        note
    );
}

export function demoLabAnalysisJson(language = "en") {
    const lang = language === "ar" ? "ar" : "en";
    if (lang === "ar") {
        return {
            summary:
                "تحليل تجريبي: بعض القيم تبدو خارج النطاق المرجعي المعتاد ويُفضّل مراجعتها مع طبيبك.",
            abnormalValues: [
                {
                    name: "الكوليسترول LDL",
                    value: "142 mg/dL",
                    status: "high",
                    explanation:
                        "يُناقش غالبًا في التثقيف الصحي للقلب؛ طبيبك يفسّره مع باقي مكونات الدهون في الدم.",
                },
            ],
            normalHighlights: [
                "الهيموغلوبين ضمن النطاق المعتاد",
                "سكر الدم الصائم ضمن النطاق المعتاد",
            ],
            followUpSuggestions: [
                "ناقش النتائج مع طبيب الرعاية الأولية",
                "حافظ على نشاط بدني منتظم حسب توجيهات طبيبك",
                "التزم بمواعيد التحاليل المتابعة إن وُجدت",
            ],
            disclaimer: "للتثقيف التجريبي فقط — وليس تشخيصًا.",
            demo: true,
        };
    }
    return {
        summary:
            "Demo analysis: a few values appear outside typical reference ranges and should be reviewed with your clinician.",
        abnormalValues: [
            {
                name: "LDL Cholesterol",
                value: "142 mg/dL",
                status: "high",
                explanation:
                    "Often discussed in heart health education; your doctor interprets with full lipid panel.",
            },
        ],
        normalHighlights: ["Hemoglobin within typical range", "Fasting glucose within typical range"],
        followUpSuggestions: [
            "Discuss results with your primary care provider",
            "Maintain regular physical activity as advised by your doctor",
            "Keep scheduled follow-up labs if recommended",
        ],
        disclaimer: "Educational demo only — not a diagnosis.",
        demo: true,
    };
}

export function demoRecommendationsJson(language = "en") {
    const lang = language === "ar" ? "ar" : "en";
    if (lang === "ar") {
        return {
            summary: "نصائح تجريبية مخصصة وفق مبادئ الصحة الوقائية العامة.",
            insights: [
                {
                    title: "الالتزام بالمتابعة الدورية",
                    detail: "الفحوصات المنتظمة تساعد على متابعة اتجاهات نتائج المختبر مع الوقت.",
                    category: "follow-up",
                },
                {
                    title: "تغذية متوازنة",
                    detail: "ركّز على الخضار والحبوب الكاملة والبروتين قليل الدهن ما لم يوجهك طبيبك بخلاف ذلك.",
                    category: "nutrition",
                },
                {
                    title: "النشاط البدني",
                    detail: "احرص على نشاط معتدل في أغلب الأيام إذا سمحت حالتك الصحية بذلك.",
                    category: "activity",
                },
            ],
            disclaimer: "للتثقيف التجريبي فقط — وليس تشخيصًا.",
            demo: true,
        };
    }
    return {
        summary: "Demo personalized insights based on general preventive health principles.",
        insights: [
            {
                title: "Stay consistent with follow-ups",
                detail: "Regular check-ups help track trends in lab work over time.",
                category: "follow-up",
            },
            {
                title: "Balanced nutrition",
                detail: "Emphasize vegetables, whole grains, and lean protein unless your clinician advises otherwise.",
                category: "nutrition",
            },
            {
                title: "Physical activity",
                detail: "Aim for moderate activity most days if medically cleared to exercise.",
                category: "activity",
            },
        ],
        disclaimer: "Educational demo only — not a diagnosis.",
        demo: true,
    };
}

function symptomIncludes(text, words) {
    return words.some((word) => text.includes(word));
}

export function demoSymptomCheckJson(symptoms, language = "en") {
    const lang = language === "ar" ? "ar" : "en";
    const text = symptoms.toLowerCase();

    const hasFever = symptomIncludes(text, ["fever", "temperature", "حرارة", "سخونة", "حمى"]);
    const hasHeadache = symptomIncludes(text, ["headache", "head ache", "صداع", "وجع راس", "وجع الرأس"]);
    const hasFatigue = symptomIncludes(text, ["fatigue", "tired", "tiredness", "تعب", "إرهاق", "ارهاق", "خمول"]);
    const hasCough = symptomIncludes(text, ["cough", "سعال", "كحة"]);

    if (lang === "ar") {
        return {
            summary:
                "بناءً على الأعراض المذكورة، قد يكون السبب مرتبطًا بعدوى فيروسية شائعة أو إرهاق عام. هذا تقدير تثقيفي فقط.",
            possibleCauses: [
                {
                    name: "عدوى فيروسية تنفسية خفيفة",
                    likelihood: hasFever || hasCough ? "medium" : "low",
                    explanation: "الحمى مع التعب أو السعال شائعة في نزلات البرد والإنفلونزا.",
                },
                {
                    name: "صداع توتر أو إرهاق",
                    likelihood: hasHeadache ? "medium" : "low",
                    explanation: "الصداع مع التعب قد يحدث بسبب قلة النوم أو التوتر أو الجفاف.",
                },
                {
                    name: "جفاف أو نقص راحة",
                    likelihood: hasFatigue ? "medium" : "low",
                    explanation: "التعب العام قد يتحسن بالسوائل والراحة إذا لم توجد أعراض خطيرة.",
                },
            ],
            suggestedSpecialty: hasHeadache && !hasFever ? "طب عام أو أمراض عصبية" : "طب عام",
            labTestsSuggested: hasFever,
            recommendedTests: hasFever
                ? ["صورة دم كاملة (CBC)", "فحص CRP إن لزم الطبيب"]
                : ["فحوصات روتينية حسب توجيه الطبيب"],
            urgency: hasFever && hasHeadache ? "soon" : "routine",
            whenToSeekCare:
                "راجع الطوارئ فورًا عند ضيق تنفس شديد، تشوش، طفح مصحوب بحمى شديدة، أو ألم صدر.",
            disclaimer: "للاستشارة الأولية فقط — وليس تشخيصًا نهائيًا. استشر طبيبًا مرخصًا.",
            demo: true,
        };
    }

    return {
        summary:
            "Based on the symptoms described, this may relate to a common viral illness or general fatigue. This is educational guidance only.",
        possibleCauses: [
            {
                name: "Mild viral illness",
                likelihood: hasFever || hasCough ? "medium" : "low",
                explanation: "Fever with fatigue or cough is common in colds and flu.",
            },
            {
                name: "Tension headache or fatigue",
                likelihood: hasHeadache ? "medium" : "low",
                explanation: "Headache with tiredness may occur with stress, poor sleep, or dehydration.",
            },
            {
                name: "Dehydration or inadequate rest",
                likelihood: hasFatigue ? "medium" : "low",
                explanation: "General fatigue may improve with fluids and rest if no red flags.",
            },
        ],
        suggestedSpecialty: hasHeadache && !hasFever ? "General Medicine or Neurology" : "General Medicine",
        labTestsSuggested: hasFever,
        recommendedTests: hasFever
            ? ["Complete blood count (CBC)", "CRP if clinically indicated"]
            : ["Routine labs as directed by a clinician"],
        urgency: hasFever && hasHeadache ? "soon" : "routine",
        whenToSeekCare:
            "Seek emergency care for severe shortness of breath, confusion, stiff neck with fever, chest pain, or rapidly worsening symptoms.",
        disclaimer: "For preliminary guidance only — not a final diagnosis. Consult a licensed provider.",
        demo: true,
    };
}

export function demoOcrText(language = "en") {
    if (language === "ar") {
        return `تقرير مختبر تجريبي
المريض: عينة
الهيموغلوبين: 13.8 g/dL
السكر (صائم): 95 mg/dL
الكوليسترول LDL: 142 mg/dL
الكوليسترول HDL: 48 mg/dL
الكرياتينين: 0.9 mg/dL`;
    }
    return `DEMO LAB REPORT
Patient: Sample
Hemoglobin: 13.8 g/dL
Glucose (fasting): 95 mg/dL
LDL Cholesterol: 142 mg/dL
HDL Cholesterol: 48 mg/dL
Creatinine: 0.9 mg/dL`;
}
