import { SymptomChecker } from "@/components/ai/symptom-checker";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "Symptom Checker | MedCare AI",
    description: "Preliminary educational symptom guidance.",
};

export default function AiSymptomsToolPage() {
    return (
        <AiSystemShell activeToolId="symptoms">
            <SymptomChecker embedded />
        </AiSystemShell>
    );
}
