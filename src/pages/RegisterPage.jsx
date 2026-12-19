import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(8),
    confirm: z.string().min(1),
});
const RegisterPage = () => {
    const { t } = useLang();
    const { signUp, isConfigured } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from ?? "/";
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirm: "",
    });
    const [loading, setLoading] = useState(false);
    const submit = async (e) => {
        e.preventDefault();
        const parsed = schema.safeParse(form);
        if (!parsed.success) {
            toast.error(t("form_error"));
            return;
        }
        if (form.password !== form.confirm) {
            toast.error(t("register_err_match"));
            return;
        }
        setLoading(true);
        const error = await signUp(form.email, form.password, form.name);
        setLoading(false);
        if (!error) {
            toast.success("Registration successful. Please verify your email before login.");
            navigate("/verify-email", { state: { email: form.email.trim().toLowerCase(), from } });
            return;
        }
        if (error.message === "AUTH_NOT_CONFIGURED")
            return; // banner already shown
        toast.error(t("register_err_generic"));
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background hero-bg", children: [_jsx("header", { className: "border-b border-border bg-background/85 backdrop-blur-md", children: _jsxs("div", { className: "container-rural py-3 flex items-center justify-between", children: [_jsxs(Link, { to: "/", className: "flex items-center gap-2.5 min-h-0", children: [_jsx(BrandLogo, { className: "shadow-soft" }), _jsx("div", { className: "font-extrabold text-base sm:text-lg text-foreground", children: t("brand") })] }), _jsx(Link, { to: "/login", state: { from }, className: "text-sm font-semibold text-primary hover:underline min-h-0", children: t("nav_login") })] }) }), _jsx("main", { className: "flex-1 flex items-center justify-center px-4 py-12", children: _jsxs("div", { className: "w-full max-w-md", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-foreground mb-2", children: t("register_title") }), _jsxs("p", { className: "text-sm text-muted-foreground", children: [t("register_sub"), " ", _jsx(Link, { to: "/login", state: { from }, className: "text-primary font-semibold hover:underline min-h-0", children: t("nav_login") })] })] }), !isConfigured && (_jsxs("div", { className: "mb-6 flex items-start gap-3 rounded-2xl border border-warning bg-warning/10 p-4 text-sm text-foreground", children: [_jsx(AlertTriangle, { className: "h-5 w-5 text-warning shrink-0 mt-0.5" }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold", children: t("auth_not_configured_title") }), _jsx("p", { className: "text-muted-foreground mt-0.5", children: t("auth_not_configured_body") })] })] })), _jsxs("form", { onSubmit: submit, className: "card-soft p-6 sm:p-8 space-y-5", children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "name", className: "text-sm font-semibold", children: t("register_name") }), _jsx(Input, { id: "name", type: "text", autoComplete: "name", value: form.name, onChange: (e) => setForm({ ...form, name: e.target.value }), className: "mt-1.5 h-12 text-base rounded-xl", maxLength: 80, required: true, disabled: !isConfigured })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "email", className: "text-sm font-semibold", children: t("register_email") }), _jsx(Input, { id: "email", type: "email", autoComplete: "email", value: form.email, onChange: (e) => setForm({ ...form, email: e.target.value }), className: "mt-1.5 h-12 text-base rounded-xl", required: true, disabled: !isConfigured })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "password", className: "text-sm font-semibold", children: t("register_password") }), _jsx(Input, { id: "password", type: "password", autoComplete: "new-password", value: form.password, onChange: (e) => setForm({ ...form, password: e.target.value }), className: "mt-1.5 h-12 text-base rounded-xl", minLength: 8, required: true, disabled: !isConfigured })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "confirm", className: "text-sm font-semibold", children: t("register_confirm") }), _jsx(Input, { id: "confirm", type: "password", autoComplete: "new-password", value: form.confirm, onChange: (e) => setForm({ ...form, confirm: e.target.value }), className: "mt-1.5 h-12 text-base rounded-xl", required: true, disabled: !isConfigured })] }), _jsx(Button, { type: "submit", disabled: loading || !isConfigured, className: "w-full h-12 bg-primary hover:bg-primary-hover text-primary-foreground text-base font-semibold rounded-xl", children: loading ? (_jsx(Loader2, { className: "h-5 w-5 animate-spin" })) : (t("register_btn")) })] })] }) })] }));
};
export default RegisterPage;
