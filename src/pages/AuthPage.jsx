import { useState } from "react";
import { useLang } from "../i18n/LanguageContext";
import LoginForm from "../components/Auth/LoginForm";
import RegisterForm from "../components/Auth/RegisterForm";
import "./AuthPage.css";

export default function AuthPage({ navigate, defaultTab = "login", onLoginSuccess }) {
  const { t } = useLang();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const switchTab = (tab) => { setActiveTab(tab); window.history.replaceState(window.history.state, "", tab === "login" ? "/connexion" : "/inscription"); };

  return (
    <div className="auth-page">
      <div className="auth-page__bg" />
      <div className="auth-page__pattern" />
      <div className="auth-page__ornament" />

      <div className="auth-page__card">
        <button className="auth-page__logo" onClick={() => navigate("home")}>
          Abayas<span>Vente</span>
        </button>
        <p className="auth-page__tagline">{t("auth.tagline")}</p>

        <div className="auth-page__tabs">
          <button className={`auth-page__tab ${activeTab === "login" ? "auth-page__tab--active" : ""}`} onClick={() => switchTab("login")}>{t("auth.login")}</button>
          <button className={`auth-page__tab ${activeTab === "register" ? "auth-page__tab--active" : ""}`} onClick={() => switchTab("register")}>{t("auth.register")}</button>
          <div className={`auth-page__tab-indicator auth-page__tab-indicator--${activeTab}`} />
        </div>

        <div className="auth-page__form-wrap">
          {activeTab === "login" ? (
            <LoginForm onSwitchTab={switchTab} navigate={navigate} onLoginSuccess={onLoginSuccess} />
          ) : (
            <RegisterForm onSwitchTab={switchTab} navigate={navigate} onLoginSuccess={onLoginSuccess} />
          )}
        </div>
      </div>
    </div>
  );
}
