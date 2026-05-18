import { LabAnalyzer } from "@/components/ai/lab-analyzer";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "Lab Analyzer | MedCare AI",
    description: "Upload lab reports for educational OCR and analysis.",
};

export default function AiLabToolPage() {
    return (
        <AiSystemShell activeToolId="lab">
            <LabAnalyzer embedded />
        </AiSystemShell>
    );
}
