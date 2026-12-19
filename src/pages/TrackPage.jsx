import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLang } from "@/i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Loader2, Search, FileSearch, CheckCircle2, Clock3, PackageCheck, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";
import { useApplications } from "@/contexts/ApplicationContext";
import { StatusBadge } from "@/components/StatusBadge";
const TrackPage = () => {
    const { t } = useLang();
    const { findByCode } = useApplications();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const submit = async (e) => {
        e.preventDefault();
        const key = code.trim().toUpperCase();
        if (!key)
            return;
        setLoading(true);
        setResult(null);
        await new Promise((r) => setTimeout(r, 400));
        const data = await findByCode(key);
        if (data) {
            setResult({ found: true, data });
            toast.success(t("track_found"));
        }
        else {
            setResult({ found: false });
            toast.error(t("track_empty_t"));
        }
        setLoading(false);
    };
    const steps = [
        { key: "submitted", label: t("status_submitted"), icon: ClipboardCheck },
        { key: "received", label: t("status_received"), icon: CheckCircle2 },
        { key: "processing", label: t("status_processing"), icon: Clock3 },
        { key: "ready", label: t("status_ready"), icon: PackageCheck },
        { key: "completed", label: t("status_completed"), icon: CheckCircle2 },
    ];
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx("section", { className: "hero-bg border-b border-border", children: _jsxs("div", { className: "container-rural py-14 sm:py-20 text-center max-w-2xl mx-auto", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_track") }), _jsx("h1", { className: "text-4xl sm:text-5xl font-extrabold mb-3", children: t("track_title") }), _jsx("p", { className: "text-muted-foreground", children: t("track_sub") })] }) }), _jsx("section", { className: "section-pad", children: _jsxs("div", { className: "container-rural max-w-3xl", children: [_jsxs("form", { onSubmit: submit, className: "card-soft p-6 sm:p-7 space-y-5", children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "code", className: "text-sm font-semibold", children: t("track_label") }), _jsx(Input, { id: "code", value: code, onChange: (e) => setCode(e.target.value), placeholder: t("track_demo_hint"), className: "mt-1.5 h-12 text-base rounded-xl uppercase", maxLength: 20 })] }), _jsx(Button, { type: "submit", disabled: loading, className: "w-full h-12 bg-primary hover:bg-primary-hover text-primary-foreground text-base font-semibold rounded-xl", children: loading ? (_jsx(Loader2, { className: "h-5 w-5 animate-spin" })) : (_jsxs(_Fragment, { children: [_jsx(Search, { className: "mr-2 h-4 w-4" }), " ", t("track_btn")] })) })] }), _jsxs("div", { className: "mt-6", children: [result?.found && result.data && (_jsxs("div", { className: "card-soft p-6 sm:p-7", children: [_jsxs("div", { className: "flex flex-wrap gap-2 items-start justify-between mb-5", children: [_jsxs("div", { children: [_jsx("div", { className: "text-xs uppercase tracking-wider text-muted-foreground font-semibold", children: t("track_label") }), _jsx("div", { className: "font-bold text-lg text-foreground", children: result.data.code })] }), _jsx(StatusBadge, { status: result.data.status })] }), _jsxs("div", { className: "grid sm:grid-cols-3 gap-3 mb-6", children: [_jsxs("div", { className: "p-3 rounded-xl bg-muted/60", children: [_jsx("div", { className: "text-xs text-muted-foreground", children: t("dashboard_name") }), _jsx("div", { className: "font-semibold", children: result.data.user_name })] }), _jsxs("div", { className: "p-3 rounded-xl bg-muted/60", children: [_jsx("div", { className: "text-xs text-muted-foreground", children: t("dashboard_service") }), _jsx("div", { className: "font-semibold", children: result.data.service_name })] }), _jsxs("div", { className: "p-3 rounded-xl bg-muted/60", children: [_jsx("div", { className: "text-xs text-muted-foreground", children: t("dashboard_updated") }), _jsx("div", { className: "font-semibold", children: new Date(result.data.updated_at).toLocaleString() })] })] }), _jsxs("div", { className: "mb-6 text-sm text-muted-foreground", children: ["Payment: ", formatPaymentStatus(result.data.payment_status), " ", result.data.payment_reference ? `• ${result.data.payment_reference}` : "", " ", result.data.transaction_id ? `• ${result.data.transaction_id}` : ""] }), _jsx("ol", { className: "relative grid grid-cols-2 sm:grid-cols-5 gap-2", children: steps.map((s, i) => {
                                                        const activeIdx = steps.findIndex((x) => x.key === result.data.status);
                                                        const done = i <= activeIdx;
                                                        const Icon = s.icon;
                                                        return (_jsxs("li", { className: "flex flex-col items-center text-center", children: [_jsx("div", { className: `h-11 w-11 rounded-full flex items-center justify-center border-2 ${done
                                                                        ? "bg-primary border-primary text-primary-foreground"
                                                                        : "bg-card border-border text-muted-foreground"}`, children: _jsx(Icon, { className: "h-5 w-5" }) }), _jsx("span", { className: `mt-2 text-xs sm:text-sm font-semibold ${done ? "text-primary" : "text-muted-foreground"}`, children: s.label })] }, s.key));
                                                    }) })] })), result && !result.found && (_jsxs("div", { className: "card-soft p-8 text-center", children: [_jsx("div", { className: "h-14 w-14 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4", children: _jsx(FileSearch, { className: "h-7 w-7 text-muted-foreground" }) }), _jsx("h3", { className: "font-bold text-lg mb-1", children: t("track_empty_t") }), _jsx("p", { className: "text-sm text-muted-foreground", children: t("track_empty_d") })] }))] })] }) })] }), _jsx(Footer, {})] }));
};
export default TrackPage;
function formatPaymentStatus(status) {
    if (status === "verified" || status === "paid")
        return "Verified";
    if (status === "rejected")
        return "Rejected";
    return "Pending";
}
