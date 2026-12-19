import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLang } from "@/i18n/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useApplications } from "@/contexts/ApplicationContext";
import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { FileSearch } from "lucide-react";
const DashboardPage = () => {
    const { t } = useLang();
    const { status, isAdmin } = useAuth();
    const { myApplications } = useApplications();
    if (status === "unauthenticated")
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: "/dashboard" } });
    if (status === "loading")
        return null;
    if (isAdmin)
        return _jsx(Navigate, { to: "/admin", replace: true });
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx("section", { className: "hero-bg border-b border-border", children: _jsxs("div", { className: "container-rural py-12 sm:py-16", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_dashboard") }), _jsx("h1", { className: "text-3xl sm:text-4xl font-extrabold mb-2", children: t("dashboard_title") }), _jsx("p", { className: "text-muted-foreground", children: t("dashboard_sub") })] }) }), _jsx("section", { className: "section-pad", children: _jsx("div", { className: "container-rural", children: myApplications.length === 0 ? (_jsxs("div", { className: "card-soft p-8 text-center max-w-2xl mx-auto", children: [_jsx("div", { className: "h-14 w-14 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4", children: _jsx(FileSearch, { className: "h-7 w-7 text-muted-foreground" }) }), _jsx("h3", { className: "font-bold text-lg mb-2", children: t("dashboard_empty_title") }), _jsx("p", { className: "text-sm text-muted-foreground mb-5", children: t("dashboard_empty_sub") }), _jsx(Button, { asChild: true, className: "rounded-xl", children: _jsx(Link, { to: "/services", children: t("nav_services") }) })] })) : (_jsx("div", { className: "grid gap-4", children: myApplications.map((app) => (_jsxs("div", { className: "card-soft p-5", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3", children: [_jsxs("div", { children: [_jsx("div", { className: "text-xs uppercase tracking-wider text-muted-foreground font-semibold", children: t("track_label") }), _jsx("div", { className: "font-bold text-lg", children: app.code })] }), _jsx(StatusBadge, { status: app.status })] }), _jsxs("div", { className: "grid sm:grid-cols-3 gap-2 text-sm", children: [_jsxs("div", { children: [_jsx("div", { className: "text-muted-foreground", children: t("dashboard_service") }), _jsx("div", { className: "font-semibold", children: app.service_name })] }), _jsxs("div", { children: [_jsx("div", { className: "text-muted-foreground", children: t("dashboard_phone") }), _jsx("div", { className: "font-semibold", children: app.phone })] }), _jsxs("div", { children: [_jsx("div", { className: "text-muted-foreground", children: t("dashboard_updated") }), _jsx("div", { className: "font-semibold", children: new Date(app.updated_at).toLocaleString() })] })] }), _jsxs("div", { className: "mt-3 text-xs text-muted-foreground", children: ["Payment: ", formatPaymentStatus(app.payment_status), " ", app.payment_reference ? `(${app.payment_reference})` : "", " ", app.transaction_id ? `• ${app.transaction_id}` : ""] })] }, app.id))) })) }) })] }), _jsx(Footer, {})] }));
};
export default DashboardPage;
function formatPaymentStatus(status) {
    if (status === "verified" || status === "paid")
        return "Verified";
    if (status === "rejected")
        return "Rejected";
    return "Pending";
}
