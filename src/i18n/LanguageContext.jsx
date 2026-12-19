import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from "react";
import { t as dict } from "./translations";
const LanguageContext = createContext(null);
const STORAGE_KEY = "dayawan_lang";
export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState("mr");
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && ["mr", "hi", "en"].includes(saved))
            setLangState(saved);
    }, []);
    const setLang = (l) => {
        setLangState(l);
        localStorage.setItem(STORAGE_KEY, l);
        document.documentElement.lang = l;
    };
    const t = (key) => dict[key]?.[lang] ?? String(key);
    const tr = (obj) => obj[lang];
    return (_jsx(LanguageContext.Provider, { value: { lang, setLang, t, tr }, children: children }));
}
export function useLang() {
    const ctx = useContext(LanguageContext);
    if (!ctx)
        throw new Error("useLang must be used within LanguageProvider");
    return ctx;
}
