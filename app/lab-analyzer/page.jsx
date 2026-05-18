import { LabAnalyzer } from "@/components/ai/lab-analyzer";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "Lab Report Analyzer | MedCare",
    description: "Educational lab report analysis with OCR.",
};

export default function LabAnalyzerPage() {
    return (
        <AiSystemShell activeToolId="lab">
            <LabAnalyzer embedded />
        </AiSystemShell>
    );
}
