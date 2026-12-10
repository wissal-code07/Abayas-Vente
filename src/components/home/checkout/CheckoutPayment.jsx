import { useState } from "react";
import { useLang } from "../../../i18n/LanguageContext";
import { formatPrice } from "../../../lib/format";
import "./CheckoutPayment.css";

const INFOS = {
  cod: { icon: "💵", desc: "Payez en espèces à la réception de votre colis." },
  card: { icon: "💳", desc: "Paiement sécurisé par carte CIB ou Edahabia sur la page de Chargily Pay." },
  virement: { icon: "🏦", desc: "Les coordonnées bancaires vous sont envoyées par e-mail ; la commande est expédiée à réception du virement." },
};

export default function CheckoutPayment({ methods, initial, total, submitting, error, onSubmit, onBack }) {
  const { t, lang } = useLang();
  const [selected, setSelected] = useState(initial || "cod");
  const [notes, setNotes] = useState("");

  return (
    <div className="checkout-payment">
      <h2 className="checkout-section__title"><span className="checkout-section__num">3</span>{t("checkout.paymentMode")}</h2>
      <div className="checkout-payment__options">
        {methods.map((m) => (
          <label key={m.value}
            className={`checkout-payment__option ${selected === m.value ? "checkout-payment__option--selected" : ""}`}
            style={!m.available ? { opacity: 0.45, cursor: "not-allowed" } : undefined}>
            <input type="radio" name="payment" disabled={!m.available} checked={selected === m.value}
              onChange={() => setSelected(m.value)} className="checkout-payment__radio" />
            <div className="checkout-payment__icon">{INFOS[m.value]?.icon}</div>
            <div className="checkout-payment__info">
              <div className="checkout-payment__info-top">
                <span className="checkout-payment__label">{m.label}</span>
                {!m.available && <span className="checkout-payment__badge">{t("checkout.unavailable")}</span>}
              </div>
              <p className="checkout-payment__desc">{INFOS[m.value]?.desc}</p>
            </div>
          </label>
        ))}
      </div>

      <div className="checkout-payment__field" style={{ marginTop: 20 }}>
        <label className="checkout-payment__label-field" htmlFor="notes">{t("checkout.notes")}</label>
        <textarea id="notes" className="checkout-payment__input" rows={2} maxLength={1000} value={notes}
          onChange={(e) => setNotes(e.target.value)} style={{ resize: "vertical", fontFamily: "inherit" }} />
      </div>

      {error && <div role="alert" className="checkout-payment__error" style={{ marginTop: 16, fontSize: 13 }}>{error}</div>}

      <div className="checkout-section__actions">
        <button className="checkout-section__back-btn" onClick={onBack} disabled={submitting}>{t("checkout.back")}</button>
        <button className="checkout-section__next-btn checkout-section__next-btn--right" disabled={submitting} onClick={() => onSubmit(selected, notes)}>
          {submitting ? t("checkout.submitting") : selected === "card" ? t("checkout.pay", { total: formatPrice(total, lang) }) : t("checkout.confirm")}
        </button>
      </div>
    </div>
  );
}
