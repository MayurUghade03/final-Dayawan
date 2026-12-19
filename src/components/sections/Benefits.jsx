import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLang } from "@/i18n/LanguageContext";
import { ShieldCheck, Zap, HandHelping, Languages } from "lucide-react";
export function Benefits() {
    const { t } = useLang();
    const items = [
        { icon: ShieldCheck, title: "benefit_trust_t", desc: "benefit_trust_d" },
        { icon: Zap, title: "benefit_fast_t", desc: "benefit_fast_d" },
        { icon: HandHelping, title: "benefit_guide_t", desc: "benefit_guide_d" },
        { icon: Languages, title: "benefit_local_t", desc: "benefit_local_d" },
    ];
    return (_jsx("section", { id: "benefits", className: "section-pad bg-muted/40 border-y border-border", children: _jsxs("div", { className: "container-rural", children: [_jsxs("div", { className: "text-center mb-12 max-w-2xl mx-auto", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_benefits") }), _jsx("h2", { className: "text-3xl sm:text-4xl font-extrabold text-foreground mb-3", children: t("benefits_title") }), _jsx("p", { className: "text-muted-foreground", children: t("benefits_sub") })] }), _jsx("div", { className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-4", children: items.map((b, i) => {
                        const Icon = b.icon;
                        return (_jsxs("div", { className: "card-soft p-6", children: [_jsx("div", { className: "h-12 w-12 rounded-xl bg-primary-soft flex items-center justify-center mb-4", children: _jsx(Icon, { className: "h-6 w-6 text-primary" }) }), _jsx("h3", { className: "font-bold text-base text-foreground mb-1.5", children: t(b.title) }), _jsx("p", { className: "text-sm text-muted-foreground leading-relaxed", children: t(b.desc) })] }, i));
                    }) })] }) }));
}
