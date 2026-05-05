"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { AuthProvider } from "@/components/auth/auth-context";
import { LanguageProvider } from "@/components/language-provider";
export function AppProviders({ children }) {
    return (_jsx(AuthProvider, { children: _jsx(LanguageProvider, { children: children }) }));
}
