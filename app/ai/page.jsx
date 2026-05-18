import { AiHub } from "@/components/ai/ai-hub";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "MedCare AI | MedCare",
    description: "Unified AI tools for educational health guidance.",
};

export default function AiHubPage() {
    return (
        <AiSystemShell activeToolId="hub" showHubLink={false}>
            <AiHub />
        </AiSystemShell>
    );
}
