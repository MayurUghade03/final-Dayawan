import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLang } from "@/i18n/LanguageContext";
import { FolderOpen, Building, ClipboardCheck } from "lucide-react";
export function DocumentsGuide() {
    const { t } = useLang();
    const steps = [
        { icon: FolderOpen, title: "step1_t", desc: "step1_d" },
        { icon: Building, title: "step2_t", desc: "step2_d" },
        { icon: ClipboardCheck, title: "step3_t", desc: "step3_d" },
    ];
    return (_jsx("section", { id: "documents", className: "section-pad bg-background", children: _jsxs("div", { className: "container-rural", children: [_jsxs("div", { className: "text-center mb-12 max-w-2xl mx-auto", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_documents") }), _jsx("h2", { className: "text-3xl sm:text-4xl font-extrabold text-foreground mb-3", children: t("docs_title") }), _jsx("p", { className: "text-muted-foreground", children: t("docs_sub") })] }), _jsx("div", { className: "grid md:grid-cols-3 gap-4 relative", children: steps.map((s, i) => {
                        const Icon = s.icon;
                        return (_jsxs("div", { className: "card-soft p-6", children: [_jsxs("div", { className: "flex items-center gap-3 mb-4", children: [_jsx("div", { className: "h-11 w-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center", children: _jsx(Icon, { className: "h-5 w-5" }) }), _jsxs("span", { className: "text-xs font-bold text-muted-foreground tracking-widest", children: ["STEP 0", i + 1] })] }), _jsx("h3", { className: "font-bold text-lg text-foreground mb-1.5", children: t(s.title) }), _jsx("p", { className: "text-sm text-muted-foreground leading-relaxed", children: t(s.desc) })] }, i));
                    }) })] }) }));
}
