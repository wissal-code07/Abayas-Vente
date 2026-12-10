import { useState } from "react";
import { useLang } from "../../../i18n/LanguageContext";
import { formatPrice } from "../../../lib/format";
import "./CheckoutDelivery.css";

const ICONS = { standard: "🏠", express: "⚡", relay: "🏪" };
const DESC = {
  standard: "Livraison à votre adresse par notre transporteur.",
  express: "Traitement prioritaire et livraison accélérée.",
  relay: "Retrait au bureau du transporteur le plus proche.",
};

export default function CheckoutDelivery({ methods, wilaya, initial, onNext, onBack }) {
  const { t, lang } = useLang();
  const [selected, setSelected] = useState(initial || "standard");
  const prix = (m) => Number(wilaya?.[`${m}_price`] ?? 0);

  return (
    <div className="checkout-delivery">
      <h2 className="checkout-section__title"><span className="checkout-section__num">2</span>{t("checkout.deliveryMode")}</h2>
      {wilaya && <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 16 }}>
        {t("checkout.wilaya")} : {lang === "ar" && wilaya.name_ar ? wilaya.name_ar : wilaya.name} — {t("checkout.delay", { d: wilaya.delay_days })}
      </p>}
      <div className="checkout-delivery__options">
        {methods.map((m) => (
          <label key={m.value} className={`checkout-delivery__option ${selected === m.value ? "checkout-delivery__option--selected" : ""}`}>
            <input type="radio" name="delivery" checked={selected === m.value} onChange={() => setSelected(m.value)} className="checkout-delivery__radio" />
            <div className="checkout-delivery__icon">{ICONS[m.value]}</div>
            <div className="checkout-delivery__info">
              <div className="checkout-delivery__info-top"><span className="checkout-delivery__label">{m.label}</span></div>
              <p className="checkout-delivery__desc">{DESC[m.value]}</p>
            </div>
            <div className={`checkout-delivery__price ${prix(m.value) === 0 ? "checkout-delivery__price--free" : ""}`}>
              {prix(m.value) === 0 ? t("common.free") : formatPrice(prix(m.value), lang)}
            </div>
          </label>
        ))}
      </div>
      <div className="checkout-section__actions">
        <button className="checkout-section__back-btn" onClick={onBack}>{t("checkout.back")}</button>
        <button className="checkout-section__next-btn checkout-section__next-btn--right" onClick={() => onNext(selected)}>{t("checkout.toPayment")}</button>
      </div>
    </div>
  );
}
