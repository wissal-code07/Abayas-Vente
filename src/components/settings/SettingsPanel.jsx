import { useEffect, useRef, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useLang } from "../../i18n/LanguageContext";
import "./SettingsPanel.css";

// Couleurs fixes des aperçus (indépendantes du thème actif)
const PALETTES = {
  dark: { bg: "#0D0D0D", card: "#1E1E1E", text: "#F0EAD6", muted: "#4A453C", gold: "#C9A84C" },
  light: { bg: "#FAF6EE", card: "#FFFFFF", text: "#2A2318", muted: "#D9CFBC", gold: "#A8842F" },
};

function Preview({ palettes }) {
  return (
    <div className="settings__preview" aria-hidden>
      {palettes.map((p, i) => (
        <div key={i} className="settings__preview-half" style={{ background: p.bg }}>
          <div className="settings__preview-bar" style={{ background: p.gold }} />
          <div className="settings__preview-line" style={{ background: p.text, width: "70%" }} />
          <div className="settings__preview-line" style={{ background: p.muted, width: "50%" }} />
          <div className="settings__preview-btn" style={{ background: p.gold }} />
          <div className="settings__preview-cards">
            <span style={{ background: p.card }} /><span style={{ background: p.card }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Paramètres de l'interface : apparence (sombre / clair / système) et langue. */
export default function SettingsPanel({ hideTitle = false }) {
  const { mode, theme, setMode } = useTheme();
  const { t, lang, setLang } = useLang();
  const [saved, setSaved] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const confirm = () => {
    setSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 2200);
  };

  const themes = [
    { id: "dark", icon: "☾", palettes: [PALETTES.dark] },
    { id: "light", icon: "☀", palettes: [PALETTES.light] },
    { id: "system", icon: "◐", palettes: [PALETTES.light, PALETTES.dark] },
  ];
  const langs = [
    { id: "fr", label: "Français" },
    { id: "ar", label: "العربية" },
  ];

  return (
    <div className="settings">
      {!hideTitle && <h2 className="settings__title">{t("settings.title")}</h2>}

      <section className="settings__block" aria-labelledby="settings-appearance">
        <div className="settings__block-head">
          <div>
            <h3 id="settings-appearance" className="settings__block-title">{t("settings.appearance")}</h3>
            <p className="settings__hint">{t("settings.appearanceHint")}</p>
          </div>
          <span className="settings__current">{t("settings.current", { theme: t(`settings.${theme}`) })}</span>
        </div>
        <div className="settings__themes" role="radiogroup" aria-labelledby="settings-appearance">
          {themes.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={mode === o.id}
              className={`settings__option ${mode === o.id ? "settings__option--active" : ""}`}
              onClick={() => { setMode(o.id); confirm(); }}
            >
              <Preview palettes={o.palettes} />
              <span className="settings__option-name"><span aria-hidden>{o.icon}</span>{t(`settings.${o.id}`)}</span>
              <span className="settings__option-desc">{t(`settings.${o.id}Desc`)}</span>
              {mode === o.id && <span className="settings__check" aria-hidden>✓</span>}
            </button>
          ))}
        </div>
      </section>

      <section className="settings__block" aria-labelledby="settings-language">
        <div>
          <h3 id="settings-language" className="settings__block-title">{t("settings.language")}</h3>
          <p className="settings__hint">{t("settings.languageHint")}</p>
        </div>
        <div className="settings__langs" role="radiogroup" aria-labelledby="settings-language">
          {langs.map((l) => (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={lang === l.id}
              className={`settings__option settings__lang ${lang === l.id ? "settings__option--active" : ""}`}
              onClick={() => { setLang(l.id); confirm(); }}
            >
              <span className="settings__lang-label" lang={l.id}>{l.label}</span>
              {lang === l.id && <span className="settings__check" aria-hidden>✓</span>}
            </button>
          ))}
        </div>
      </section>

      <p className="settings__saved" role="status">{saved ? `✓ ${t("settings.saved")}` : ""}</p>
    </div>
  );
}
