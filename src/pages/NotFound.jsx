import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useLang } from "@/i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
const NotFound = () => {
    const location = useLocation();
    const { t } = useLang();
    useEffect(() => {
        console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    }, [location.pathname]);
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-background hero-bg px-4", children: _jsxs("div", { className: "text-center max-w-md", children: [_jsx("div", { className: "text-7xl sm:text-8xl font-extrabold text-primary mb-2 tracking-tight", children: "404" }), _jsx("h1", { className: "text-2xl sm:text-3xl font-bold mb-3", children: t("not_found_title") }), _jsx("p", { className: "text-muted-foreground mb-6", children: location.pathname }), _jsx(Button, { asChild: true, size: "lg", className: "rounded-xl h-12 px-6", children: _jsxs(Link, { to: "/", children: [_jsx(Home, { className: "mr-2 h-4 w-4" }), " ", t("not_found_home")] }) })] }) }));
};
export default NotFound;
