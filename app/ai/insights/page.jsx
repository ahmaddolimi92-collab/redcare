import { HealthInsights } from "@/components/ai/health-insights";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "Health Insights | MedCare AI",
    description: "Personalized educational health recommendations.",
};

export default function AiInsightsToolPage() {
    return (
        <AiSystemShell activeToolId="insights">
            <HealthInsights embedded />
        </AiSystemShell>
    );
}
