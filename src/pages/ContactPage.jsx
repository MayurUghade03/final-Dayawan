import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/sections/Contact";
import { useLang } from "@/i18n/LanguageContext";
const ContactPage = () => {
    const { t } = useLang();
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx("section", { className: "hero-bg border-b border-border", children: _jsxs("div", { className: "container-rural py-14 sm:py-20 text-center max-w-2xl mx-auto", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_contact") }), _jsx("h1", { className: "text-4xl sm:text-5xl font-extrabold mb-3", children: t("contact_title") }), _jsx("p", { className: "text-muted-foreground", children: t("contact_sub") })] }) }), _jsx(Contact, { withHeading: false })] }), _jsx(Footer, {})] }));
};
export default ContactPage;
