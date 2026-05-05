"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
export function InteractiveLoginAvatar({ email, password, focusedField, errorTick, success, }) {
    const [blink, setBlink] = useState(false);
    const [shake, setShake] = useState(false);
    useEffect(() => {
        const min = 2200;
        const max = 4200;
        let timer;
        const schedule = () => {
            const wait = Math.floor(Math.random() * (max - min + 1)) + min;
            timer = setTimeout(() => {
                setBlink(true);
                setTimeout(() => setBlink(false), 140);
                schedule();
            }, wait);
        };
        schedule();
        return () => clearTimeout(timer);
    }, []);
    useEffect(() => {
        if (!errorTick)
            return;
        setShake(true);
        const timer = setTimeout(() => setShake(false), 420);
        return () => clearTimeout(timer);
    }, [errorTick]);
    const coveringEyes = focusedField === "password" || password.length > 0;
    const eyeX = coveringEyes ? 0 : Math.min(3, email.length * 0.2);
    const eyeY = focusedField === "email" ? -1 : 0;
    const mouthStyle = useMemo(() => {
        if (success)
            return "h-5 w-11 rounded-b-full border-b-[3px] border-slate-600 bg-transparent";
        if (coveringEyes)
            return "h-1.5 w-6 rounded-full bg-slate-600";
        if (email.length > 0)
            return "h-4 w-9 rounded-b-full bg-slate-600/90";
        return "h-2 w-7 rounded-full bg-slate-600/85";
    }, [coveringEyes, email.length, success]);
    return (_jsx("div", { className: "mx-auto mb-5 flex w-full max-w-[260px] items-center justify-center", children: _jsxs("div", { className: `relative h-40 w-40 ${shake ? "animate-[avatar-shake_0.42s_ease-in-out]" : ""}`, children: [_jsx("div", { className: "avatar-float absolute inset-0 rounded-full border-2 border-sky-300 bg-sky-200 shadow-[0_12px_25px_-15px_rgba(0,0,0,0.5)]" }), _jsx("div", { className: "absolute inset-x-4 bottom-2 h-[46%] rounded-t-[44px] bg-white" }), _jsx("div", { className: "absolute left-1/2 top-6 h-[62%] w-[52%] -translate-x-1/2 rounded-[46px] border border-slate-200 bg-white" }), _jsx("div", { className: "absolute left-1/2 top-6 h-8 w-14 -translate-x-1/2 bg-white [clip-path:polygon(0%_100%,10%_50%,23%_66%,35%_30%,45%_56%,57%_25%,66%_52%,80%_32%,88%_56%,100%_45%,100%_100%)]" }), _jsxs("div", { className: "absolute left-1/2 top-[4.3rem] flex -translate-x-1/2 items-center gap-5", children: [_jsx("div", { className: "h-3.5 w-3.5 rounded-full bg-slate-700", children: _jsx("div", { className: "h-2 w-2 rounded-full bg-slate-100 transition-transform duration-200", style: {
                                    transform: `translate(${eyeX}px, ${eyeY}px) scaleY(${blink ? 0.12 : 1})`,
                                    transformOrigin: "center",
                                } }) }), _jsx("div", { className: "h-3.5 w-3.5 rounded-full bg-slate-700", children: _jsx("div", { className: "h-2 w-2 rounded-full bg-slate-100 transition-transform duration-200", style: {
                                    transform: `translate(${eyeX}px, ${eyeY}px) scaleY(${blink ? 0.12 : 1})`,
                                    transformOrigin: "center",
                                } }) })] }), _jsx("div", { className: `absolute left-1/2 top-[5.8rem] -translate-x-1/2 transition-all duration-300 ${mouthStyle}` }), _jsx("div", { className: "absolute left-1/2 top-[7.4rem] h-1.5 w-6 -translate-x-1/2 rounded-full bg-slate-700" }), _jsx("div", { className: `absolute left-4 top-[3.8rem] h-14 w-7 rounded-full bg-sky-300/80 transition-all duration-300 ${coveringEyes ? "translate-x-8 -translate-y-1 rotate-[28deg]" : "translate-x-0"}` }), _jsx("div", { className: `absolute right-4 top-[3.8rem] h-14 w-7 rounded-full bg-sky-300/80 transition-all duration-300 ${coveringEyes ? "-translate-x-8 -translate-y-1 -rotate-[28deg]" : "translate-x-0"}` }), _jsx("div", { className: `absolute left-1/2 top-[4.4rem] h-8 w-8 -translate-x-[2.7rem] rounded-full border border-sky-300 bg-sky-400 transition-all duration-300 ${coveringEyes ? "opacity-100" : "opacity-0 -translate-y-4"}` }), _jsx("div", { className: `absolute left-1/2 top-[4.4rem] h-8 w-8 translate-x-[1.7rem] rounded-full border border-sky-300 bg-sky-400 transition-all duration-300 ${coveringEyes ? "opacity-100" : "opacity-0 -translate-y-4"}` }), _jsx("style", { children: `
          .avatar-float {
            animation: avatar-float 2.8s ease-in-out infinite;
          }
          @keyframes avatar-float {
            0% { transform: translateY(0); }
            50% { transform: translateY(-3px); }
            100% { transform: translateY(0); }
          }
          @keyframes avatar-shake {
            0% { transform: translateX(0); }
            20% { transform: translateX(-6px); }
            40% { transform: translateX(6px); }
            60% { transform: translateX(-4px); }
            80% { transform: translateX(4px); }
            100% { transform: translateX(0); }
          }
        ` })] }) }));
}
