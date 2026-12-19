import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/contexts/AuthContext";
const VerifyEmailPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { resendVerificationEmail, status, user, isConfigured } = useAuth();
    const [email, setEmail] = useState((location.state?.email ?? user?.email ?? "").trim());
    const from = (location.state?.from ?? "/").trim() || "/";
    const [resending, setResending] = useState(false);
    const verificationError = useMemo(() => {
        const query = new URLSearchParams(location.search);
        const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
        const message = query.get("error_description") || hash.get("error_description") || query.get("error");
        if (!message)
            return null;
        const normalized = decodeURIComponent(message).toLowerCase();
        if (normalized.includes("expired"))
            return "Verification link expired. Please request a new verification email.";
        return "Verification link is invalid or already used. Please request a fresh verification email.";
    }, [location.hash, location.search]);
    const emailVerified = status === "authenticated" && Boolean(user?.email_confirmed_at);
    const resend = async () => {
        const normalizedEmail = email.trim().toLowerCase();
        if (!normalizedEmail) {
            toast.error("Please enter your registered email address.");
            return;
        }
        setResending(true);
        try {
            const error = await resendVerificationEmail(normalizedEmail);
            if (error) {
                toast.error("Unable to resend verification email right now. Please try again.");
                return;
            }
            toast.success("Verification email sent. Please check your inbox.");
        }
        finally {
            setResending(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background hero-bg", children: [_jsx("header", { className: "border-b border-border bg-background/85 backdrop-blur-md", children: _jsxs("div", { className: "container-rural py-3 flex items-center justify-between", children: [_jsxs(Link, { to: "/", className: "flex items-center gap-2.5 min-h-0", children: [_jsx(BrandLogo, { className: "shadow-soft" }), _jsx("div", { className: "font-extrabold text-base sm:text-lg text-foreground", children: "Dayawan Village Connect" })] }), _jsx(Link, { to: "/login", state: { from }, className: "text-sm font-semibold text-primary hover:underline min-h-0", children: "Go to Login" })] }) }), _jsx("main", { className: "flex-1 flex items-center justify-center px-4 py-12", children: _jsxs("div", { className: "w-full max-w-md card-soft p-6 sm:p-8 space-y-5", children: [_jsxs("div", { className: "text-center space-y-2", children: [_jsx("div", { className: "mx-auto h-12 w-12 rounded-xl bg-primary-soft flex items-center justify-center", children: _jsx(MailCheck, { className: "h-6 w-6 text-primary" }) }), _jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-foreground", children: "Verify your email" }), _jsx("p", { className: "text-sm text-muted-foreground", children: emailVerified
                                        ? "Email verified successfully. You can now log in."
                                        : "Registration successful. Please verify your email before login." })] }), verificationError && (_jsx("div", { className: "rounded-xl border border-warning bg-warning/10 p-3 text-sm text-foreground", children: verificationError })), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "verify-email-input", children: "Registered email" }), _jsx(Input, { id: "verify-email-input", type: "email", value: email, onChange: (event) => setEmail(event.target.value), disabled: !isConfigured || resending })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => void resend(), disabled: !isConfigured || resending, children: resending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : "Resend Verification Email" }), _jsx(Button, { type: "button", onClick: () => navigate("/login", { state: { from } }), children: "Go to Login" })] })] }) })] }));
};
export default VerifyEmailPage;
