import { useState } from "react";
import { useLang } from "../i18n/LanguageContext";
import { requestPasswordReset } from "../services/authService";
import { apiError } from "../lib/format";
import "./AuthPage.css";
import "../components/Auth/AuthForms.css";

export default function ForgotPasswordPage({ navigate }) {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await requestPasswordReset(email.trim());
      setMessage(data.message);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__bg" />
      <div className="auth-page__card">
        <h1 className="auth-page__logo" style={{ marginBottom: 8 }}>{t("auth.forgotTitle")}</h1>
        <p className="auth-page__tagline" style={{ textTransform: "none", letterSpacing: 0, lineHeight: 1.6 }}>{t("auth.forgotDesc")}</p>
        {message ? (
          <div className="auth-form">
            <div className="auth-form__api-error" style={{ borderColor: "#44aa66", color: "var(--success-text)" }}>{message}</div>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            {error && <div className="auth-form__api-error">{error}</div>}
            <div className="auth-form__field">
              <label className="auth-form__label" htmlFor="email">{t("auth.email")}</label>
              <input id="email" className="auth-form__input" type="email" required autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button className="auth-form__submit" disabled={loading}>{t("auth.sendLink")}</button>
          </form>
        )}
        <p className="auth-form__switch">
          <button type="button" className="auth-form__switch-link" onClick={() => navigate("login")}>{t("auth.backToLogin")}</button>
        </p>
      </div>
    </div>
  );
}
