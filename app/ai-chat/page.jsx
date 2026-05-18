import { AIChatbot } from "@/components/ai/ai-chatbot";
import { AiSystemShell } from "@/components/ai/ai-system-shell";

export const metadata = {
    title: "AI Medical Assistant | MedCare",
    description: "Educational medical and lab guidance powered by AI.",
};

export default function AiChatPage() {
    return (
        <AiSystemShell activeToolId="chat">
            <AIChatbot embedded />
        </AiSystemShell>
    );
}
