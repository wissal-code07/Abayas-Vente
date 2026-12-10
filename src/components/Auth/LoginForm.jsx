import { useState } from "react";
import { login } from "../../services/authService";
import { apiError as messageApi } from "../../lib/format";
import { useLang } from "../../i18n/LanguageContext";
import "./AuthForms.css";

export default function LoginForm({ onSwitchTab, navigate, onLoginSuccess }) {
  const { t } = useLang();
  const [form, setForm]                 = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors]             = useState({});
  const [loading, setLoading]           = useState(false);
  const [apiError, setApiError]         = useState("");

  const validate = () => {
    const e = {};
    if (!form.email)    e.email    = t("auth.required");
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t("auth.invalidEmail");
    if (!form.password) e.password = t("auth.required");
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setApiError("");
    try {
      const user = await login(form.email, form.password);
      onLoginSuccess(user); // ← App.jsx gère la redirection selon is_staff
    } catch (err) {
      setApiError(err.response?.status === 401 ? t("auth.badCredentials") : messageApi(err));
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>

      {apiError && <div className="auth-form__api-error">{apiError}</div>}

      <div className={`auth-form__field ${errors.email ? "auth-form__field--error" : ""}`}>
        <label className="auth-form__label">{t("auth.email")}</label>
        <input
          className="auth-form__input"
          type="email"
          placeholder="votre@email.com"
          value={form.email}
          onChange={set("email")}
          autoComplete="email"
        />
        {errors.email && <p className="auth-form__error">{errors.email}</p>}
      </div>

      <div className={`auth-form__field ${errors.password ? "auth-form__field--error" : ""}`}>
        <div className="auth-form__label-row">
          <label className="auth-form__label">{t("auth.password")}</label>
          <button type="button" className="auth-form__forgot" onClick={() => navigate("forgot-password")}>
            {t("auth.forgot")}
          </button>
        </div>
        <div className="auth-form__input-wrap">
          <input
            className="auth-form__input"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={form.password}
            onChange={set("password")}
            autoComplete="current-password"
          />
          <button type="button" className="auth-form__eye" onClick={() => setShowPassword((v) => !v)}>
            {showPassword ? "🙈" : "👁"}
          </button>
        </div>
        {errors.password && <p className="auth-form__error">{errors.password}</p>}
      </div>

      <button
        type="submit"
        className={`auth-form__submit ${loading ? "auth-form__submit--loading" : ""}`}
        disabled={loading}
      >
        {loading ? t("auth.loggingIn") : t("auth.submitLogin")}
      </button>

      <p className="auth-form__switch">
        {t("auth.noAccount")}{" "}
        <button type="button" className="auth-form__switch-link" onClick={() => onSwitchTab("register")}>
          {t("auth.createAccount")}
        </button>
      </p>
    </form>
  );
}