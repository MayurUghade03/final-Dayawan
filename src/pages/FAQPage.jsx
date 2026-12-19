import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLang } from "@/i18n/LanguageContext";
import { FAQS } from "@/i18n/translations";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
const FAQPage = () => {
    const { t, tr } = useLang();
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx("section", { className: "hero-bg border-b border-border", children: _jsxs("div", { className: "container-rural py-14 sm:py-20 text-center max-w-2xl mx-auto", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_faq") }), _jsx("h1", { className: "text-4xl sm:text-5xl font-extrabold mb-3", children: t("faq_title") }), _jsx("p", { className: "text-muted-foreground", children: t("faq_sub") })] }) }), _jsx("section", { className: "section-pad", children: _jsx("div", { className: "container-rural max-w-3xl", children: _jsx(Accordion, { type: "single", collapsible: true, className: "space-y-3", children: FAQS.map((f, i) => (_jsxs(AccordionItem, { value: `q-${i}`, className: "card-soft px-5 border", children: [_jsx(AccordionTrigger, { className: "text-left text-base font-semibold hover:no-underline", children: tr(f.q) }), _jsx(AccordionContent, { className: "text-muted-foreground text-[15px] leading-relaxed", children: tr(f.a) })] }, i))) }) }) })] }), _jsx(Footer, {})] }));
};
export default FAQPage;
