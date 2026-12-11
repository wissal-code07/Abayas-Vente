import { useState } from "react";
import { useLang } from "../../../i18n/LanguageContext";
import { formatPrice, localized } from "../../../lib/format";
import "./CheckoutSummary.css";

export default function CheckoutSummary({ cart, quote, deliveryKnown, couponCode, onApplyCoupon, onRemoveCoupon, couponError }) {
  const { t, lang } = useLang();
  const [code, setCode] = useState("");

  return (
    <div className="checkout-summary">
      <h3 className="checkout-summary__title">{t("checkout.summary")}</h3>
      <div className="checkout-summary__items">
        {cart.map((item, i) => (
          <div className="checkout-summary__item" key={i}>
            <div className="checkout-summary__item-thumb" style={{ background: "var(--dark3)", overflow: "hidden" }}>
              {item.image && <img src={item.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
            <div className="checkout-summary__item-info">
              <p className="checkout-summary__item-name">{localized(item, "name", lang)}</p>
              <p className="checkout-summary__item-opts">{[item.selectedSize, item.selectedColor].filter(Boolean).join(" · ")}</p>
              <p className="checkout-summary__item-qty">× {item.quantity}</p>
            </div>
            <span className="checkout-summary__item-price">{formatPrice(item.price * item.quantity, lang)}</span>
          </div>
        ))}
      </div>

      <div className="checkout-summary__promo" style={{ margin: "16px 0" }}>
        <p className="checkout-summary__row" style={{ marginBottom: 8 }}>{t("checkout.promo")}</p>
        {couponCode ? (
          <div className="checkout-summary__row">
            <span style={{ color: "var(--gold)", letterSpacing: 2 }}>{couponCode}</span>
            <button onClick={onRemoveCoupon} aria-label="✕" style={{ color: "var(--text-muted)" }}>✕</button>
          </div>
        ) : (
          <form style={{ display: "flex", gap: 8 }} onSubmit={(e) => { e.preventDefault(); if (code.trim()) onApplyCoupon(code.trim()); }}>
            <input className="checkout-address__input" style={{ flex: 1, textTransform: "uppercase" }} value={code}
              placeholder={t("checkout.promoPlaceholder")} onChange={(e) => setCode(e.target.value)} />
            <button className="btn btn--outline" style={{ padding: "10px 14px" }}>{t("checkout.apply")}</button>
          </form>
        )}
        {couponError && <p className="checkout-address__error" style={{ marginTop: 6 }}>{couponError}</p>}
      </div>

      <div className="checkout-summary__totals">
        <div className="checkout-summary__row"><span>{t("cart.subtotal")}</span><span>{formatPrice(quote.subtotal, lang)}</span></div>
        {Number(quote.discount) > 0 && (
          <div className="checkout-summary__row" style={{ color: "var(--success-text)" }}>
            <span>{t("checkout.discount")}</span><span>− {formatPrice(quote.discount, lang)}</span>
          </div>
        )}
        <div className="checkout-summary__row">
          <span>{t("checkout.shippingCost")}</span>
          <span>{deliveryKnown ? formatPrice(quote.delivery_price, lang) : t("checkout.chooseWilaya")}</span>
        </div>
        <div className="checkout-summary__divider" />
        <div className="checkout-summary__row checkout-summary__row--total">
          <span>{t("checkout.total")}</span><span>{formatPrice(quote.total, lang)}</span>
        </div>
      </div>
      <div className="checkout-summary__badges">
        <span className="checkout-summary__badge">{t("checkout.secure")}</span>
        <span className="checkout-summary__badge">🚚 {t("footer.delivery")}</span>
      </div>
    </div>
  );
}
