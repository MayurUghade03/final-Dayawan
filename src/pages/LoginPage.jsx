import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLang } from "@/i18n/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { BrandLogo } from "@/components/BrandLogo";
const schema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
});
const RATE_LIMIT_MESSAGE = "Too many requests. Please wait a moment and try again.";
const AUTH_IN_PROGRESS_MESSAGE = "Login request already in progress. Please wait.";
const RATE_LIMIT_COOLDOWN_MS = getRateLimitCooldownMs();
function isRateLimitError(error) {
    return error.status === 429;
}
function isEmailVerificationError(error) {
    const message = (error.message ?? "").toLowerCase();
    return message.includes("email not confirmed") || message.includes("email not verified");
}
function getRateLimitCooldownMs() {
    const rawValue = import.meta.env.VITE_AUTH_RATE_LIMIT_COOLDOWN_MS;
    const parsed = Number(rawValue);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 10_000;
}
const LoginPage = () => {
    const { t } = useLang();
    const { signIn, isConfigured } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from ?? "/";
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [retryBlockedUntil, setRetryBlockedUntil] = useState(0);
    const renderCountRef = useRef(0);
    const retryBlocked = retryBlockedUntil > Date.now();
    useEffect(() => {
        if (!import.meta.env.DEV)
            return;
        renderCountRef.current += 1;
        if (renderCountRef.current > 1) {
            console.debug("[auth] LoginPage re-render", { count: renderCountRef.current });
        }
    });
    useEffect(() => {
        if (!retryBlockedUntil)
            return;
        const delay = retryBlockedUntil - Date.now();
        if (delay <= 0) {
            setRetryBlockedUntil(0);
            return;
        }
        const timeoutId = window.setTimeout(() => setRetryBlockedUntil(0), delay);
        return () => window.clearTimeout(timeoutId);
    }, [retryBlockedUntil]);
    const submit = async (e) => {
        e.preventDefault();
        if (loading) {
            toast.error(AUTH_IN_PROGRESS_MESSAGE);
            return;
        }
        if (retryBlocked) {
            toast.error(RATE_LIMIT_MESSAGE);
            return;
        }
        const parsed = schema.safeParse(form);
        if (!parsed.success) {
            toast.error(t("form_error"));
            return;
        }
        if (import.meta.env.DEV) {
            console.debug("[auth] Login submit started");
        }
        setLoading(true);
        try {
            const error = await signIn(form.email, form.password);
            if (!error) {
                toast.success(t("login_success"));
                navigate(from, { replace: true });
                return;
            }
            if (error.message === "AUTH_NOT_CONFIGURED")
                return; // banner already shown
            if (error.message === "AUTH_REQUEST_IN_PROGRESS") {
                toast.error(AUTH_IN_PROGRESS_MESSAGE);
                return;
            }
            if (isRateLimitError(error)) {
                setRetryBlockedUntil(Date.now() + RATE_LIMIT_COOLDOWN_MS);
                toast.error(RATE_LIMIT_MESSAGE);
                return;
            }
            if (isEmailVerificationError(error)) {
                toast.error("Please verify your email before logging in.");
                navigate("/verify-email", {
                    state: { email: form.email.trim().toLowerCase() },
                });
                return;
            }
            if (error.status === 400 || error.status === 401) {
                toast.error(t("login_err_credentials"));
            }
            else {
                toast.error(t("login_err_generic"));
            }
        }
        catch (error) {
            console.error("Unexpected login failure:", error);
            toast.error(t("login_err_generic"));
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background hero-bg", children: [_jsx("header", { className: "border-b border-border bg-background/85 backdrop-blur-md", children: _jsxs("div", { className: "container-rural py-3 flex items-center justify-between", children: [_jsxs(Link, { to: "/", className: "flex items-center gap-2.5 min-h-0", children: [_jsx(BrandLogo, { className: "shadow-soft" }), _jsx("div", { className: "font-extrabold text-base sm:text-lg text-foreground", children: t("brand") })] }), _jsx(Link, { to: "/register", state: { from }, className: "text-sm font-semibold text-primary hover:underline min-h-0", children: t("nav_register") })] }) }), _jsx("main", { className: "flex-1 flex items-center justify-center px-4 py-12", children: _jsxs("div", { className: "w-full max-w-md", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-foreground mb-2", children: t("login_title") }), _jsxs("p", { className: "text-sm text-muted-foreground", children: [t("login_sub"), " ", _jsx(Link, { to: "/register", state: { from }, className: "text-primary font-semibold hover:underline min-h-0", children: t("nav_register") })] })] }), !isConfigured && (_jsxs("div", { className: "mb-6 flex items-start gap-3 rounded-2xl border border-warning bg-warning/10 p-4 text-sm text-foreground", children: [_jsx(AlertTriangle, { className: "h-5 w-5 text-warning shrink-0 mt-0.5" }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold", children: t("auth_not_configured_title") }), _jsx("p", { className: "text-muted-foreground mt-0.5", children: t("auth_not_configured_body") })] })] })), _jsxs("form", { onSubmit: submit, className: "card-soft p-6 sm:p-8 space-y-5", children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "email", className: "text-sm font-semibold", children: t("login_email") }), _jsx(Input, { id: "email", type: "email", autoComplete: "email", value: form.email, onChange: (e) => setForm({ ...form, email: e.target.value }), className: "mt-1.5 h-12 text-base rounded-xl", required: true, disabled: !isConfigured })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "password", className: "text-sm font-semibold", children: t("login_password") }), _jsx(Input, { id: "password", type: "password", autoComplete: "current-password", value: form.password, onChange: (e) => setForm({ ...form, password: e.target.value }), className: "mt-1.5 h-12 text-base rounded-xl", required: true, disabled: !isConfigured })] }), _jsx(Button, { type: "submit", disabled: loading || !isConfigured || retryBlocked, className: "w-full h-12 bg-primary hover:bg-primary-hover text-primary-foreground text-base font-semibold rounded-xl", children: loading ? (_jsx(Loader2, { className: "h-5 w-5 animate-spin" })) : (t("login_btn")) })] })] }) })] }));
};
export default LoginPage;
