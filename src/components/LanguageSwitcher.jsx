import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Languages } from "lucide-react";
import { LANGUAGES } from "@/i18n/translations";
import { useLang } from "@/i18n/LanguageContext";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
export function LanguageSwitcher() {
    const { lang, setLang } = useLang();
    const current = LANGUAGES.find((l) => l.code === lang);
    return (_jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsxs(Button, { variant: "outline", size: "sm", className: "gap-1.5 rounded-full border h-9 px-3", children: [_jsx(Languages, { className: "h-4 w-4 text-primary" }), _jsx("span", { className: "font-semibold text-foreground", children: current?.label })] }) }), _jsx(DropdownMenuContent, { align: "end", className: "min-w-[160px] rounded-xl", children: LANGUAGES.map((l) => (_jsxs(DropdownMenuItem, { onClick: () => setLang(l.code), className: `text-base py-2.5 cursor-pointer ${lang === l.code ? "bg-primary-soft font-semibold text-primary" : ""}`, children: [_jsx("span", { className: "text-xs text-muted-foreground w-7", children: l.short }), _jsx("span", { children: l.label })] }, l.code))) })] }));
}
