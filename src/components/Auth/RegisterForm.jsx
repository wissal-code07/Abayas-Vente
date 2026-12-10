import { useState } from "react";
import { login, register } from "../../services/authService";
import { apiError as messageApi } from "../../lib/format";
import { useLang } from "../../i18n/LanguageContext";
import "./AuthForms.css";

export default function RegisterForm({ onSwitchTab, onLoginSuccess }) {
  const { t } = useLang();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", terms: false });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = t("auth.required");
    if (!form.lastName.trim())  e.lastName  = t("auth.required");
    if (!form.email)            e.email     = t("auth.required");
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t("auth.invalidEmail");
    if (!form.password)         e.password  = t("auth.required");
    else if (form.password.length < 8) e.password = t("auth.min8");
    if (form.password !== form.confirmPassword) e.confirmPassword = t("auth.mismatch");
    if (!form.terms) e.terms = t("auth.mustAccept");
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setApiError("");
    try {
      await register(form);
      // Auto-login après inscription
      const user = await login(form.email, form.password);
      onLoginSuccess(user);
    } catch (err) {
      setApiError(messageApi(err));
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8)          s++;
    if (/[A-Z]/.test(p))        s++;
    if (/[0-9]/.test(p))        s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthLabel = ["", "Faible", "Moyen", "Fort", "Très fort"][strength];
  const strengthClass = ["", "weak", "medium", "strong", "very-strong"][strength];

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>

      {apiError && <div className="auth-form__api-error">{apiError}</div>}

      <div className="auth-form__row">
        <div className={`auth-form__field ${errors.firstName ? "auth-form__field--error" : ""}`}>
          <label className="auth-form__label">{t("auth.firstName")}</label>
          <input className="auth-form__input" type="text" placeholder="Fatima" value={form.firstName} onChange={set("firstName")} />
          {errors.firstName && <p className="auth-form__error">{errors.firstName}</p>}
        </div>
        <div className={`auth-form__field ${errors.lastName ? "auth-form__field--error" : ""}`}>
          <label className="auth-form__label">{t("auth.lastName")}</label>
          <input className="auth-form__input" type="text" placeholder="Benali" value={form.lastName} onChange={set("lastName")} />
          {errors.lastName && <p className="auth-form__error">{errors.lastName}</p>}
        </div>
      </div>

      <div className={`auth-form__field ${errors.email ? "auth-form__field--error" : ""}`}>
        <label className="auth-form__label">{t("auth.email")}</label>
        <input className="auth-form__input" type="email" placeholder="votre@email.com" value={form.email} onChange={set("email")} autoComplete="email" />
        {errors.email && <p className="auth-form__error">{errors.email}</p>}
      </div>

      <div className={`auth-form__field ${errors.password ? "auth-form__field--error" : ""}`}>
        <label className="auth-form__label">{t("auth.password")}</label>
        <div className="auth-form__input-wrap">
          <input className="auth-form__input" type={showPassword ? "text" : "password"} placeholder={t("auth.min8")} value={form.password} onChange={set("password")} autoComplete="new-password" />
          <button type="button" className="auth-form__eye" onClick={() => setShowPassword((v) => !v)}>{showPassword ? "🙈" : "👁"}</button>
        </div>
        {form.password && (
          <div className="auth-form__strength">
            <div className="auth-form__strength-bars">
              {[1,2,3,4].map((i) => (
                <div key={i} className={`auth-form__strength-bar ${i <= strength ? `auth-form__strength-bar--${strengthClass}` : ""}`} />
              ))}
            </div>
            <span className={`auth-form__strength-label auth-form__strength-label--${strengthClass}`}>{strengthLabel}</span>
          </div>
        )}
        {errors.password && <p className="auth-form__error">{errors.password}</p>}
      </div>

      <div className={`auth-form__field ${errors.confirmPassword ? "auth-form__field--error" : ""}`}>
        <label className="auth-form__label">{t("auth.confirmPassword")}</label>
        <input className="auth-form__input" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={set("confirmPassword")} autoComplete="new-password" />
        {errors.confirmPassword && <p className="auth-form__error">{errors.confirmPassword}</p>}
      </div>

      <div className={errors.terms ? "auth-form__field--error" : ""}>
        <label className="auth-form__checkbox">
          <input type="checkbox" checked={form.terms} onChange={set("terms")} />
          <span className="auth-form__checkbox-custom" />
          <span className="auth-form__checkbox-label">
            {t("auth.terms")}
          </span>
        </label>
        {errors.terms && <p className="auth-form__error">{errors.terms}</p>}
      </div>

      <button type="submit" className={`auth-form__submit ${loading ? "auth-form__submit--loading" : ""}`} disabled={loading}>
        {loading ? t("auth.creating") : t("auth.create")}
      </button>

      <p className="auth-form__switch">
        {t("auth.haveAccount")}{" "}
        <button type="button" className="auth-form__switch-link" onClick={() => onSwitchTab("login")}>{t("auth.submitLogin")}</button>
      </p>
    </form>
  );
}
