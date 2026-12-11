import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { translations } from "./translations";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "fr");

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const t = useCallback((key, vars = {}) => {
    let text = translations[lang]?.[key] ?? translations.fr[key] ?? key;
    Object.entries(vars).forEach(([k, v]) => { text = text.replaceAll(`{${k}}`, v); });
    return text;
  }, [lang]);

  const value = useMemo(() => ({
    lang, setLang, t, isRTL: lang === "ar",
    toggleLang: () => setLang((l) => (l === "fr" ? "ar" : "fr")),
  }), [lang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);
