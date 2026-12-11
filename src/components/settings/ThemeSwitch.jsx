import { useTheme } from "../../context/ThemeContext";
import { useLang } from "../../i18n/LanguageContext";
import "./SettingsPanel.css";

const OPTIONS = [
  { id: "dark", icon: "☾" },
  { id: "light", icon: "☀" },
  { id: "system", icon: "◐" },
];

/** Choix rapide du thème (pied de page), disponible sans compte. */
export default function ThemeSwitch() {
  const { mode, setMode } = useTheme();
  const { t } = useLang();
  return (
    <div className="theme-switch" role="radiogroup" aria-label={t("settings.appearance")}>
      {OPTIONS.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={mode === o.id} onClick={() => setMode(o.id)}>
          <span aria-hidden>{o.icon}</span>{t(`settings.${o.id}`)}
        </button>
      ))}
    </div>
  );
}
