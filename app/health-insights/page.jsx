import { HealthInsights } from "@/components/ai/health-insights";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "Health Insights | MedCare",
    description: "Personalized educational health recommendations from your lab history.",
};

export default function HealthInsightsPage() {
    return (
        <AiSystemShell activeToolId="insights">
            <HealthInsights embedded />
        </AiSystemShell>
    );
}
