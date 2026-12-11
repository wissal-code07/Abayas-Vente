import { useLang } from "../i18n/LanguageContext";
import SettingsPanel from "../components/settings/SettingsPanel";
import "./AccountPage.css";

/** Paramètres d'affichage accessibles à tous, avec ou sans compte. */
export default function SettingsPage() {
  const { t } = useLang();
  return (
    <div className="account-page">
      <div className="account-page__hero">
        <span className="account-page__tag">{t("settings.tag")}</span>
        <h1 className="account-page__title">{t("settings.pageTitle")} <em>{t("settings.pageTitleEm")}</em></h1>
        <div className="account-page__line" />
      </div>
      <div className="settings-page">
        <SettingsPanel hideTitle />
        <p className="settings__hint" style={{ textAlign: "center" }}>{t("settings.noAccount")}</p>
      </div>
    </div>
  );
}
