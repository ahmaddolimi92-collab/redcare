import { SymptomChecker } from "@/components/ai/symptom-checker";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "Symptom Checker | MedCare",
    description: "Preliminary educational symptom guidance — not a final diagnosis.",
};

export default function SymptomCheckerPage() {
    return (
        <AiSystemShell activeToolId="symptoms">
            <SymptomChecker embedded />
        </AiSystemShell>
    );
}
