import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Services } from "@/components/sections/Services";
import { useLang } from "@/i18n/LanguageContext";
const ServicesPage = () => {
    const { t } = useLang();
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx("section", { className: "hero-bg border-b border-border", children: _jsxs("div", { className: "container-rural py-14 sm:py-20 text-center max-w-2xl mx-auto", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_services") }), _jsx("h1", { className: "text-4xl sm:text-5xl font-extrabold mb-3", children: t("services_title") }), _jsx("p", { className: "text-muted-foreground", children: t("services_sub") })] }) }), _jsx(Services, { showHeader: false })] }), _jsx(Footer, {})] }));
};
export default ServicesPage;
