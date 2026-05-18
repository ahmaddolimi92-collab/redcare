import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getClinics, getDoctors, getHospitals, getLaboratories } from "@/lib/healthcare-data";
import { normalizeAiLanguage } from "@/lib/ai-language";
import { tScheduling } from "@/lib/scheduling-messages";
import {
    buildAvailableSlots,
    countBookingsPerSlot,
    fetchProviderAvailability,
    formatSlotLabel,
    getPatientSchedulingPrefs,
    scoreAndRankSlots,
    savePatientSchedulingPrefs,
} from "@/lib/smart-scheduling";

async function resolveFacility(targetType, targetId) {
    if (targetType === "doctor") {
        const doctors = await getDoctors();
        const d = doctors.find((item) => item.id === targetId);
        return { name: d?.name, address: d?.hospital ?? "", testType: "general" };
    }
    if (targetType === "clinic") {
        const clinics = await getClinics();
        const c = clinics.find((item) => item.id === targetId);
        return { name: c?.name, address: c?.address ?? "", testType: "general" };
    }
    if (targetType === "hospital") {
        const hospitals = await getHospitals();
        const h = hospitals.find((item) => item.id === targetId);
        return { name: h?.name, address: h?.address ?? "", testType: "general" };
    }
    if (targetType === "laboratory") {
        const labs = await getLaboratories();
        const lab = labs.find((item) => item.id === targetId);
        return {
            name: lab?.nameEn ?? lab?.name,
            address: lab?.address ?? "",
            testType: lab?.category ?? "analysis",
        };
    }
    return { name: null, address: "", testType: "general" };
}

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const language = normalizeAiLanguage(searchParams.get("language"));
    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json({ message: tScheduling("unauthorized", language) }, { status: 401 });
    }
    if (user.role !== "patient") {
        return NextResponse.json({ message: tScheduling("patientOnly", language) }, { status: 403 });
    }

    const targetType = searchParams.get("targetType");
    const targetId = Number(searchParams.get("targetId"));
    const userArea = searchParams.get("userArea")?.trim() || "";
    const testType = searchParams.get("testType")?.trim() || "";

    if (!targetType || !["doctor", "clinic", "hospital", "laboratory"].includes(targetType)) {
        return NextResponse.json({ message: tScheduling("invalidTarget", language) }, { status: 400 });
    }
    if (!Number.isInteger(targetId) || targetId <= 0) {
        return NextResponse.json({ message: tScheduling("invalidTarget", language) }, { status: 400 });
    }

    if (userArea || testType) {
        await savePatientSchedulingPrefs(user.id, {
            area: userArea,
            preferredTestType: testType,
            notifyEnabled: true,
        });
    }

    const prefs = await getPatientSchedulingPrefs(user.id);
    const area = userArea || prefs.area || "";
    const facility = await resolveFacility(targetType, targetId);
    const effectiveTestType = testType || prefs.preferredTestType || facility.testType;

    const availabilityData = await fetchProviderAvailability(targetType, targetId);
    const slots = buildAvailableSlots(
        availabilityData.availability ?? [],
        availabilityData.unavailableDates ?? [],
        14,
    );
    const bookingCounts = await countBookingsPerSlot(targetType, targetId);

    const ranked = scoreAndRankSlots(slots, {
        bookingCounts,
        userArea: area,
        facilityAddress: facility.address,
        targetType,
        testType: effectiveTestType,
        language,
    }).map((slot) => ({
        ...slot,
        label: formatSlotLabel(slot, language),
        reason: slot.recommended ? tScheduling("bestPick", language) : slot.crowdLabel,
    }));

    return NextResponse.json({
        targetType,
        targetId,
        facilityName: facility.name,
        facilityAddress: facility.address,
        userArea: area,
        testType: effectiveTestType,
        suggestions: ranked.slice(0, 12),
        bestSlot: ranked[0] ?? null,
    });
}
