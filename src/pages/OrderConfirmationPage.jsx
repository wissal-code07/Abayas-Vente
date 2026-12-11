import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { getOrder } from "../services/orderService";
import { formatPrice } from "../lib/format";
import "../components/home/checkout/CheckoutConfirmation.css";

export default function OrderConfirmationPage({ navigate }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { t, lang } = useLang();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let tentatives = 0;
    let timer;
    const charger = () => getOrder(id).then((o) => {
      setOrder(o);
      // Retour de paiement : le webhook peut arriver quelques secondes après
      if (params.get("paiement") === "ok" && o.payment_status !== "paid" && tentatives++ < 5) {
        timer = setTimeout(charger, 2000);
      }
    }).catch(() => setError(true));
    charger();
    return () => clearTimeout(timer);
  }, [id, params]);

  if (error) {
    return <div className="checkout-confirmation" style={{ paddingTop: 160 }}><p>{t("common.error")}</p></div>;
  }
  if (!order) return <div className="page-loading">{t("common.loading")}</div>;

  const retour = params.get("paiement");
  const paiementMsg = order.payment_method !== "card" ? null
    : order.payment_status === "paid" ? t("confirm.paid")
    : retour === "echec" || order.payment_status === "failed" ? t("confirm.payFailed")
    : t("confirm.payPending");

  return (
    <div className="checkout-page checkout-page--confirmed" style={{ paddingTop: 100 }}>
      <div className="checkout-confirmation">
        <div className="checkout-confirmation__icon">✓</div>
        <h1 className="checkout-confirmation__title">{t("confirm.title")}</h1>
        <p className="checkout-confirmation__subtitle">{t("confirm.subtitle")}</p>
        {paiementMsg && <p className="checkout-confirmation__subtitle" style={{ color: order.payment_status === "paid" ? "var(--success-text)" : "var(--warning-text)" }}>{paiementMsg}</p>}

        <div className="checkout-confirmation__order-num">
          <span className="checkout-confirmation__order-label">{t("confirm.number")}</span>
          <span className="checkout-confirmation__order-value">{order.order_number}</span>
        </div>

        <div className="checkout-confirmation__details">
          <div className="checkout-confirmation__detail-block">
            <p className="checkout-confirmation__detail-title">{t("checkout.shippingAddress")}</p>
            <div className="checkout-confirmation__detail-content">
              <p>{order.shipping_name}</p>
              <p>{order.shipping_address}</p>
              <p>{order.shipping_city}, {order.shipping_wilaya}</p>
              <p>{order.shipping_phone}</p>
            </div>
          </div>
          <div className="checkout-confirmation__detail-block">
            <p className="checkout-confirmation__detail-title">{t("checkout.delivery")} / {t("checkout.payment")}</p>
            <div className="checkout-confirmation__detail-content">
              <p>{order.delivery_method_display}</p>
              <p>{order.payment_method_display}</p>
            </div>
          </div>
        </div>

        <div className="checkout-confirmation__items">
          {order.items.map((item) => (
            <div className="checkout-confirmation__item" key={item.id}>
              <span className="checkout-confirmation__item-name">{item.quantity} × {item.product_name}</span>
              <span className="checkout-confirmation__item-opts">{[item.size, item.color].filter(Boolean).join(" · ")}</span>
              <span className="checkout-confirmation__item-price">{formatPrice(item.total_price, lang)}</span>
            </div>
          ))}
          {Number(order.discount) > 0 && (
            <div className="checkout-confirmation__item">
              <span className="checkout-confirmation__item-name">{t("checkout.discount")} ({order.coupon_code})</span>
              <span className="checkout-confirmation__item-price">− {formatPrice(order.discount, lang)}</span>
            </div>
          )}
          <div className="checkout-confirmation__item">
            <span className="checkout-confirmation__item-name">{t("checkout.shippingCost")}</span>
            <span className="checkout-confirmation__item-price">{formatPrice(order.delivery_price, lang)}</span>
          </div>
          <div className="checkout-confirmation__item">
            <strong className="checkout-confirmation__item-name">{t("checkout.total")}</strong>
            <strong className="checkout-confirmation__item-price">{formatPrice(order.total, lang)}</strong>
          </div>
        </div>

        <div className="checkout-confirmation__actions">
          <button className="btn btn-primary" onClick={() => navigate(`/compte/commandes?id=${order.id}`)}>{t("confirm.track")}</button>
          <button className="btn btn--outline" onClick={() => navigate("catalogue")}>{t("confirm.continue")}</button>
        </div>
      </div>
    </div>
  );
}
