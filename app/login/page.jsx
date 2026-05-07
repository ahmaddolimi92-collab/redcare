"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";
import { InteractiveLoginAvatar } from "@/components/auth/interactive-login-avatar";
export default function LoginPage() {
    const router = useRouter();
    const { t } = useLanguage();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [focusedField, setFocusedField] = useState(null);
    const [role, setRole] = useState("auto");
    const [error, setError] = useState("");
    const [errorTick, setErrorTick] = useState(0);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const onSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess(false);
        setLoading(true);
        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, role }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.message ?? "Login failed.");
                setErrorTick((prev) => prev + 1);
                return;
            }
            setSuccess(true);
            await new Promise((resolve) => setTimeout(resolve, 450));
            if (data.role === "manager")
                router.push("/manager");
            else if (data.role === "patient")
                router.push("/patient");
            else if (data.role === "doctor")
                router.push("/doctor");
            else if (data.role === "clinic")
                router.push("/clinic");
            else if (data.role === "hospital")
                router.push("/hospital");
            else if (data.role === "laboratory")
                router.push("/laboratory");
            else
                router.push("/");
            router.refresh();
        }
        catch {
            setError("Something went wrong. Please try again.");
            setErrorTick((prev) => prev + 1);
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "bg-background py-12", children: _jsxs("div", { className: "mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 lg:p-8", children: [_jsx(InteractiveLoginAvatar, { email: email, password: password, focusedField: focusedField, errorTick: errorTick, success: success }), _jsx("h1", { className: "font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground", children: t("auth.login.title") }), _jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: t("auth.login.subtitle") }), _jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: t("auth.login.default_manager") }), _jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: t("auth.login.demo_accounts") }), _jsxs("form", { onSubmit: onSubmit, className: "mt-6 flex flex-col gap-4", children: [_jsxs("div", { className: "relative", children: [_jsx(Input, { id: "login-email", type: "email", placeholder: " ", value: email, onChange: (event) => setEmail(event.target.value), onFocus: () => setFocusedField("email"), onBlur: () => setFocusedField(null), className: "peer h-12 pt-4", required: true }), _jsx("label", { htmlFor: "login-email", className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:text-xs peer-focus:text-primary peer-[&:not(:placeholder-shown)]:top-0 peer-[&:not(:placeholder-shown)]:text-xs", children: t("auth.login.email") })] }), _jsxs("div", { className: "relative", children: [_jsx(Input, { id: "login-password", type: "password", placeholder: " ", value: password, onChange: (event) => setPassword(event.target.value), onFocus: () => setFocusedField("password"), onBlur: () => setFocusedField(null), className: "peer h-12 pt-4", required: true }), _jsx("label", { htmlFor: "login-password", className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-focus:top-0 peer-focus:text-xs peer-focus:text-primary peer-[&:not(:placeholder-shown)]:top-0 peer-[&:not(:placeholder-shown)]:text-xs", children: t("auth.login.password") })] }), _jsxs("select", { value: role, onChange: (event) => setRole(event.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm outline-none", children: [_jsx("option", { value: "auto", children: t("auth.login.role.auto") }), _jsx("option", { value: "patient", children: t("auth.login.role.patient") }), _jsx("option", { value: "doctor", children: t("auth.login.role.doctor") }), _jsx("option", { value: "clinic", children: t("auth.login.role.clinic") }), _jsx("option", { value: "hospital", children: t("auth.login.role.hospital") }), _jsx("option", { value: "laboratory", children: t("auth.login.role.laboratory") }), _jsx("option", { value: "manager", children: t("auth.login.role.manager") })] }), error ? _jsx("p", { className: "text-sm text-destructive", children: error }) : null, _jsx(Button, { type: "submit", disabled: loading, children: loading ? t("auth.login.signing_in") : t("auth.login.sign_in") })] }), _jsxs("p", { className: "mt-4 text-sm text-muted-foreground", children: [t("auth.login.no_account"), " ", _jsx(Link, { href: "/register", className: "font-medium text-primary hover:underline", children: t("auth.login.create_one") })] })] }) }));
}
