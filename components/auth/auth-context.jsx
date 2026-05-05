"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo, useState } from "react";
const AuthContext = createContext(undefined);
export function AuthProvider({ children }) {
    const [subscribedPlanId, setSubscribedPlanId] = useState(null);
    const value = useMemo(() => ({
        user: { name: "Guest User", email: "guest@medcare.com" },
        isAuthenticated: true,
        subscribedPlanId,
        subscribeToPlan: (planId) => setSubscribedPlanId(planId),
    }), [subscribedPlanId]);
    return _jsx(AuthContext.Provider, { value: value, children: children });
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
}
