"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

export function AIChatbot({ embedded = false }) {
    const { t, language } = useLanguage();
    const [sessionId, setSessionId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const bottomRef = useRef(null);
    const textDir = language === "ar" ? "rtl" : "ltr";

    const loadSessions = useCallback(async () => {
        const response = await fetch(`/api/ai-chat?language=${encodeURIComponent(language)}`);
        if (response.status === 401 || response.status === 403) {
            setError(t("ai.login_required"));
            return;
        }
        const data = await response.json();
        setSessions(data.sessions ?? []);
    }, [t, language]);

    const loadSession = useCallback(async (id) => {
        if (!id) {
            setMessages([]);
            return;
        }
        const response = await fetch(
            `/api/ai-chat?sessionId=${encodeURIComponent(id)}&language=${encodeURIComponent(language)}`,
        );
        if (!response.ok)
            return;
        const data = await response.json();
        setMessages(
            (data.messages ?? []).map((row) => ({
                id: row.id,
                role: row.role,
                content: row.message,
            })),
        );
    }, [language]);

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                await loadSessions();
            }
            finally {
                setLoading(false);
            }
        })();
    }, [loadSessions]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, sending]);

    const startNewChat = () => {
        setSessionId(null);
        setMessages([]);
        setError("");
    };

    const selectSession = async (id) => {
        setSessionId(id);
        setError("");
        await loadSession(id);
    };

    const sendMessage = async (event) => {
        event.preventDefault();
        const text = input.trim();
        if (!text || sending)
            return;

        setSending(true);
        setError("");
        setInput("");
        setMessages((prev) => [...prev, { id: `tmp-${Date.now()}`, role: "user", content: text }]);

        try {
            const response = await fetch("/api/ai-chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text, sessionId, language }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? t("ai.chat_error"));
                setMessages((prev) => prev.slice(0, -1));
                return;
            }
            setSessionId(data.sessionId);
            setMessages((prev) => [
                ...prev,
                { id: `reply-${Date.now()}`, role: "assistant", content: data.reply },
            ]);
            await loadSessions();
        }
        catch {
            setError(t("ai.chat_error"));
            setMessages((prev) => prev.slice(0, -1));
        }
        finally {
            setSending(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin" />
            </div>
        );
    }

    return (
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
            <aside className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-foreground">{t("ai.chat_history")}</h2>
                    <Button type="button" size="sm" variant="outline" onClick={startNewChat}>
                        {t("ai.new_chat")}
                    </Button>
                </div>
                <ul className="mt-3 max-h-[420px] space-y-1 overflow-y-auto text-sm">
                    {sessions.length === 0 ? (
                        <li className="text-muted-foreground">{t("ai.no_history")}</li>
                    ) : (
                        sessions.map((session) => (
                            <li key={session.sessionId}>
                                <button
                                    type="button"
                                    onClick={() => selectSession(session.sessionId)}
                                    className={cn(
                                        "w-full rounded-md px-2 py-2 text-left transition-colors hover:bg-secondary",
                                        sessionId === session.sessionId && "bg-primary/10 text-primary",
                                    )}
                                >
                                    <p className="line-clamp-2 font-medium">
                                        {session.preview || t("ai.chat_session")}
                                    </p>
                                </button>
                            </li>
                        ))
                    )}
                </ul>
            </aside>

            <div className="flex min-h-[480px] flex-col rounded-xl border border-border bg-card">
                <div className="border-b border-border px-4 py-3">
                    <h1 className="font-[family-name:var(--font-heading)] text-xl font-bold text-foreground">
                        {t("ai.chat_title")}
                    </h1>
                    <p className="text-sm text-muted-foreground">{t("ai.chat_subtitle")}</p>
                </div>

                {!embedded ? (
                    <Alert className="mx-4 mt-3 border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                        <AlertDescription className="text-xs" dir={textDir}>
                            {t("ai.disclaimer")}
                        </AlertDescription>
                    </Alert>
                ) : null}

                {error ? <p className="mx-4 mt-3 text-sm text-destructive">{error}</p> : null}

                <ScrollArea className="flex-1 px-4 py-4">
                    <div className="space-y-4">
                        {messages.length === 0 ? (
                            <p className="text-center text-sm text-muted-foreground" dir={textDir}>
                                {t("ai.chat_empty")}
                            </p>
                        ) : (
                            messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={cn(
                                        "flex gap-3",
                                        msg.role === "user" ? "justify-end" : "justify-start",
                                    )}
                                >
                                    {msg.role === "assistant" ? (
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <Bot className="h-4 w-4" />
                                        </div>
                                    ) : null}
                                    <div
                                        className={cn(
                                            "max-w-[85%] rounded-lg px-3 py-2 text-sm",
                                            msg.role === "user"
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-secondary text-foreground",
                                        )}
                                        dir={textDir}
                                    >
                                        {msg.content}
                                    </div>
                                    {msg.role === "user" ? (
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                            <User className="h-4 w-4" />
                                        </div>
                                    ) : null}
                                </div>
                            ))
                        )}
                        {sending ? (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                {t("ai.thinking")}
                            </div>
                        ) : null}
                        <div ref={bottomRef} />
                    </div>
                </ScrollArea>

                <form onSubmit={sendMessage} className="flex gap-2 border-t border-border p-4">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={t("ai.chat_placeholder")}
                        disabled={Boolean(error && error === t("ai.login_required")) || sending}
                        maxLength={4000}
                    />
                    <Button
                        type="submit"
                        disabled={!input.trim() || sending || error === t("ai.login_required")}
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
}
