import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Contact } from "@/components/sections/Contact";
const Index = () => {
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx(Hero, {}), _jsx(Services, { limit: 3 }), _jsx(Contact, {})] }), _jsx(Footer, {})] }));
};
export default Index;
