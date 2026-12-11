import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useLang } from "../../../i18n/LanguageContext";
import { findWilayaCode, wilayaLabel } from "../../../lib/wilaya";
import "./CheckoutAddress.css";

const PHONE = /^\+?[\d\s.-]{9,20}$/;

export default function CheckoutAddress({ addresses, wilayas, initial, onNext }) {
  const { user } = useAuth();
  const { t, lang } = useLang();
  const defaut = addresses.find((a) => a.is_default) || addresses[0];
  const [mode, setMode] = useState(initial?.id || (!initial && addresses.length) ? "saved" : "new");
  const [selectedId, setSelectedId] = useState(initial?.id || defaut?.id || null);
  const [form, setForm] = useState(initial && !initial.id ? initial : {
    first_name: user?.firstName || "", last_name: user?.lastName || "", address: "", city: "",
    wilaya_code: "", phone: user?.phone || "", save: true,
  });
  const [errors, setErrors] = useState({});

  const setField = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    ["first_name", "last_name", "address", "city"].forEach((f) => { if (!String(form[f] || "").trim()) e[f] = t("checkout.required"); });
    if (!form.wilaya_code) e.wilaya_code = t("checkout.required");
    if (!PHONE.test(form.phone || "")) e.phone = t("checkout.invalidPhone");
    return e;
  };

  const handleNext = () => {
    if (mode === "saved") {
      const addr = addresses.find((a) => a.id === selectedId);
      if (!addr) return;
      const code = findWilayaCode(wilayas, addr.wilaya);
      if (!code) { setErrors({ saved: `${t("checkout.wilaya")} : ${t("checkout.required")}` }); return; }
      onNext({ ...addr, wilaya_code: code });
    } else {
      const errs = validate();
      if (Object.keys(errs).length) { setErrors(errs); return; }
      onNext({ ...form, wilaya_code: Number(form.wilaya_code) });
    }
  };

  const field = (name, label, props = {}) => (
    <div className={`checkout-address__field ${errors[name] ? "error" : ""}`}>
      <label className="checkout-address__label" htmlFor={`f-${name}`}>{label} *</label>
      <input id={`f-${name}`} className="checkout-address__input" value={form[name] || ""} onChange={setField(name)} {...props} />
      {errors[name] && <p className="checkout-address__error">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="checkout-address">
      <h2 className="checkout-section__title"><span className="checkout-section__num">1</span>{t("checkout.shippingAddress")}</h2>

      {addresses.length > 0 && (
        <div className="checkout-address__tabs">
          <button className={`checkout-address__tab ${mode === "saved" ? "checkout-address__tab--active" : ""}`} onClick={() => setMode("saved")}>
            {t("checkout.savedAddresses")}
          </button>
          <button className={`checkout-address__tab ${mode === "new" ? "checkout-address__tab--active" : ""}`} onClick={() => setMode("new")}>
            {t("checkout.newAddress")}
          </button>
        </div>
      )}

      {mode === "saved" && addresses.length > 0 && (
        <div className="checkout-address__saved">
          {addresses.map((addr) => (
            <label key={addr.id} className={`checkout-address__card ${selectedId === addr.id ? "checkout-address__card--selected" : ""}`}>
              <input type="radio" name="address" checked={selectedId === addr.id} onChange={() => setSelectedId(addr.id)} className="checkout-address__radio" />
              <div className="checkout-address__card-content">
                <div className="checkout-address__card-header">
                  {addr.label && <span className="checkout-address__card-label">{addr.label}</span>}
                  {addr.is_default && <span className="checkout-address__default">{t("checkout.default")}</span>}
                </div>
                <p className="checkout-address__card-name">{addr.first_name} {addr.last_name}</p>
                <p className="checkout-address__card-text">{addr.address}</p>
                <p className="checkout-address__card-text">{addr.city}, {addr.wilaya}</p>
                <p className="checkout-address__card-text">{addr.phone}</p>
              </div>
            </label>
          ))}
          {errors.saved && <p className="checkout-address__error">{errors.saved}</p>}
        </div>
      )}

      {mode === "new" && (
        <div className="checkout-address__form">
          <div className="checkout-address__row">
            {field("first_name", t("checkout.firstName"), { autoComplete: "given-name" })}
            {field("last_name", t("checkout.lastName"), { autoComplete: "family-name" })}
          </div>
          {field("address", t("checkout.street"), { placeholder: t("checkout.streetPlaceholder"), autoComplete: "street-address" })}
          <div className="checkout-address__row">
            <div className={`checkout-address__field ${errors.wilaya_code ? "error" : ""}`}>
              <label className="checkout-address__label" htmlFor="f-wilaya">{t("checkout.wilaya")} *</label>
              <select id="f-wilaya" className="checkout-address__input checkout-address__select" value={form.wilaya_code} onChange={setField("wilaya_code")}>
                <option value="">{t("checkout.choose")}</option>
                {wilayas.map((w) => <option key={w.code} value={w.code}>{wilayaLabel(w, lang)}</option>)}
              </select>
              {errors.wilaya_code && <p className="checkout-address__error">{errors.wilaya_code}</p>}
            </div>
            {field("city", t("checkout.city"), { autoComplete: "address-level2" })}
          </div>
          {field("phone", t("checkout.phone"), { type: "tel", placeholder: "0555 00 00 00", autoComplete: "tel" })}
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>
            <input type="checkbox" checked={!!form.save} onChange={setField("save")} /> Enregistrer dans mes adresses
          </label>
        </div>
      )}

      <button className="checkout-section__next-btn" onClick={handleNext}>{t("checkout.toDelivery")}</button>
    </div>
  );
}
