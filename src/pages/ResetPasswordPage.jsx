import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { confirmPasswordReset } from "../services/authService";
import { apiError } from "../lib/format";
import "./AuthPage.css";
import "../components/Auth/AuthForms.css";

export default function ResetPasswordPage({ navigate }) {
  const { t } = useLang();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError(t("auth.mismatch")); return; }
    setLoading(true);
    setError("");
    try {
      const data = await confirmPasswordReset(params.get("uid"), params.get("token"), form.password);
      setDone(data.message);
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
        <h1 className="auth-page__logo" style={{ marginBottom: 24 }}>{t("auth.resetTitle")}</h1>
        {done ? (
          <div className="auth-form">
            <div className="auth-form__api-error" style={{ borderColor: "#44aa66", color: "var(--success-text)" }}>{done}</div>
            <button className="auth-form__submit" onClick={() => navigate("login")}>{t("auth.submitLogin")}</button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            {error && <div className="auth-form__api-error">{error}</div>}
            <div className="auth-form__field">
              <label className="auth-form__label" htmlFor="pw">{t("auth.newPassword")}</label>
              <input id="pw" className="auth-form__input" type="password" required minLength={8} autoComplete="new-password"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="auth-form__field">
              <label className="auth-form__label" htmlFor="pw2">{t("auth.confirmPassword")}</label>
              <input id="pw2" className="auth-form__input" type="password" required autoComplete="new-password"
                value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
            </div>
            <button className="auth-form__submit" disabled={loading}>{t("auth.save")}</button>
          </form>
        )}
      </div>
    </div>
  );
}
