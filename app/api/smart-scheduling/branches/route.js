import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getLaboratories } from "@/lib/healthcare-data";
import { getLaboratoryDisplayName } from "@/lib/laboratory-utils";
import { normalizeAiLanguage } from "@/lib/ai-language";
import { tScheduling } from "@/lib/scheduling-messages";
import {
    buildAvailableSlots,
    countBookingsPerSlot,
    districtMatchScore,
    fetchProviderAvailability,
    getPeakFactor,
    estimateWaitMinutes,
    crowdLevelFromWait,
} from "@/lib/smart-scheduling";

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

    const userArea = searchParams.get("userArea")?.trim() || "";
    const testType = searchParams.get("testType")?.trim() || "analysis";
    const categoryFilter = searchParams.get("category") || testType;

    const laboratories = await getLaboratories();
    const filtered = laboratories.filter((lab) => {
        if (categoryFilter === "imaging")
            return lab.category === "imaging";
        if (categoryFilter === "analysis")
            return lab.category === "analysis";
        return true;
    });

    const branches = [];

    for (const lab of filtered.slice(0, 8)) {
        let slotCount = 0;
        let avgWait = 20;
        const data = await fetchProviderAvailability("laboratory", lab.id);
        const slots = buildAvailableSlots(data.availability ?? [], data.unavailableDates ?? [], 7);
        slotCount = slots.length;
        const counts = await countBookingsPerSlot("laboratory", lab.id);
        if (slots.length > 0) {
            const sample = slots[0];
            const peak = getPeakFactor(sample.hour, "laboratory", lab.category);
            avgWait = estimateWaitMinutes(counts.get(sample.value) ?? 0, peak);
        }

        const distanceScore = districtMatchScore(userArea, lab.address);
        const crowdLevel = crowdLevelFromWait(avgWait);
        const score = distanceScore * 2 + slotCount * 2 - avgWait * 0.5;

        branches.push({
            targetType: "laboratory",
            targetId: lab.id,
            name: getLaboratoryDisplayName(lab, language),
            address: lab.address,
            category: lab.category,
            phone: lab.phone,
            distanceScore,
            availableSlots: slotCount,
            estimatedWaitMinutes: avgWait,
            crowdLevel,
            score: Math.round(score),
            label:
                distanceScore >= 20
                    ? tScheduling("nearestBranch", language)
                    : getLaboratoryDisplayName(lab, language),
        });
    }

    branches.sort((a, b) => b.score - a.score);

    return NextResponse.json({
        userArea,
        testType: categoryFilter,
        branches: branches.slice(0, 5),
    });
}
