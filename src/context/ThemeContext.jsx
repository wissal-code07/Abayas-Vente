import { createContext, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);
const STORAGE_KEY = "theme";
const MODES = ["dark", "light", "system"];

const systemTheme = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";

/**
 * Thème de l'interface : "dark" (par défaut), "light" ou "system" (suit le réglage de l'appareil).
 * Le choix est mémorisé dans le navigateur et appliqué via l'attribut data-theme de <html>.
 */
export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return MODES.includes(saved) ? saved : "dark";
  });
  const [system, setSystem] = useState(systemTheme);

  // Suit les changements du réglage système en mode « Système »
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: light)");
    if (!mq) return;
    const onChange = () => setSystem(mq.matches ? "light" : "dark");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const theme = mode === "system" ? system : mode;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
    const root = document.documentElement;
    root.classList.add("theme-transition");
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#FAF6EE" : "#0D0D0D");
    const id = setTimeout(() => root.classList.remove("theme-transition"), 400);
    return () => clearTimeout(id);
  }, [mode, theme]);

  const value = useMemo(() => ({
    mode,
    theme,
    setMode,
    toggleTheme: () => setMode(theme === "dark" ? "light" : "dark"),
  }), [mode, theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
