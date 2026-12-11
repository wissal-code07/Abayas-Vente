import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { cancelOrder, getOrders, payOrder } from "../../services/orderService";
import { useLang } from "../../i18n/LanguageContext";
import { apiError, formatDate, formatPrice } from "../../lib/format";
import "./AccountOrders.css";

export const STATUS_COLORS = {
  pending: "#C9A84C", confirmed: "#4488cc", shipped: "#4488cc", delivered: "#44aa66", cancelled: "#cc4444",
};
const ETAPES = ["pending", "confirmed", "shipped", "delivered"];

function Suivi({ order, lang }) {
  if (order.status === "cancelled") return null;
  const index = ETAPES.indexOf(order.status);
  const libelles = { pending: "En attente", confirmed: "Confirmée", shipped: "Expédiée", delivered: "Livrée" };
  return (
    <ol className="acc-orders__tracker" aria-label="Suivi">
      {ETAPES.map((e, i) => {
        const date = order.history?.find((h) => h.status === e)?.created_at;
        return (
          <li key={e} className={`acc-orders__tracker-step ${i <= index ? "done" : ""}`}>
            <span className="acc-orders__tracker-dot">{i <= index ? "✓" : i + 1}</span>
            <span className="acc-orders__tracker-label">{libelles[e]}</span>
            {date && <span className="acc-orders__tracker-date">{formatDate(date, lang)}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default function AccountOrders({ navigate }) {
  const { t, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const selectedId = Number(params.get("id")) || null;
  const selected = orders.find((o) => o.id === selectedId);
  const select = (order) => setParams(order ? { id: order.id } : {});

  const load = () => getOrders().then(setOrders).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleCancel = async (order) => {
    if (!window.confirm(t("orders.cancelConfirm"))) return;
    try {
      await cancelOrder(order.id);
      await load();
    } catch (err) { setMessage(apiError(err)); }
  };

  const handlePay = async (order) => {
    try {
      const { payment_url } = await payOrder(order.id);
      window.location.assign(payment_url);
    } catch (err) { setMessage(apiError(err)); }
  };

  if (loading) return <div className="acc-orders"><p>{t("common.loading")}</p></div>;

  if (selected) {
    const color = STATUS_COLORS[selected.status];
    return (
      <div className="acc-orders">
        <button className="acc-orders__back" onClick={() => select(null)}>{t("orders.back")}</button>
        <div className="acc-orders__detail">
          <div className="acc-orders__detail-header">
            <div>
              <h2 className="acc-orders__detail-id">{selected.order_number}</h2>
              <p className="acc-orders__detail-date">{formatDate(selected.created_at, lang, true)}</p>
            </div>
            <span className="acc-orders__status-badge" style={{ color, borderColor: color }}>{selected.status_display}</span>
          </div>

          <Suivi order={selected} lang={lang} />
          {selected.tracking_number && (
            <p className="acc-orders__tracking">{t("orders.tracking")} : <strong>{selected.tracking_number}</strong></p>
          )}

          <div className="acc-orders__detail-items">
            <h3 className="acc-orders__detail-subtitle">{t("orders.items")}</h3>
            {selected.items.map((item) => (
              <div className="acc-orders__detail-item" key={item.id}>
                <div className="acc-orders__detail-item-thumb" style={{ overflow: "hidden" }}>
                  {item.product_image && <img src={item.product_image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                </div>
                <div className="acc-orders__detail-item-info">
                  {item.product_slug
                    ? <a className="acc-orders__detail-item-name" href={`/produit/${item.product_slug}`}
                        onClick={(e) => { e.preventDefault(); navigate("product", { slug: item.product_slug }); }}>{item.product_name}</a>
                    : <p className="acc-orders__detail-item-name">{item.product_name}</p>}
                  <p className="acc-orders__detail-item-opts">{[item.size, item.color, `× ${item.quantity}`].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="acc-orders__detail-item-price">{formatPrice(item.total_price, lang)}</span>
              </div>
            ))}
          </div>

          <div className="acc-orders__detail-summary">
            <div className="acc-orders__detail-row"><span>{t("cart.subtotal")}</span><span>{formatPrice(selected.subtotal, lang)}</span></div>
            {Number(selected.discount) > 0 && (
              <div className="acc-orders__detail-row"><span>{t("checkout.discount")} ({selected.coupon_code})</span><span>− {formatPrice(selected.discount, lang)}</span></div>
            )}
            <div className="acc-orders__detail-row"><span>{t("checkout.shippingCost")} — {selected.delivery_method_display}</span><span>{formatPrice(selected.delivery_price, lang)}</span></div>
            <div className="acc-orders__detail-row"><span>{t("orders.paymentStatus")} — {selected.payment_method_display}</span><span>{selected.payment_status_display}</span></div>
            <div className="acc-orders__detail-divider" />
            <div className="acc-orders__detail-row acc-orders__detail-row--total"><span>{t("checkout.total")}</span><span>{formatPrice(selected.total, lang)}</span></div>
          </div>

          <div className="acc-orders__detail-address">
            <h3 className="acc-orders__detail-subtitle">{t("checkout.shippingAddress")}</h3>
            <p>{selected.shipping_name} — {selected.shipping_phone}</p>
            <p>{selected.shipping_address}, {selected.shipping_city}, {selected.shipping_wilaya}</p>
          </div>

          {message && <p role="alert" style={{ color: "var(--error-text)", marginTop: 16 }}>{message}</p>}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
            {selected.payment_method === "card" && selected.payment_status !== "paid" && selected.status !== "cancelled" && (
              <button className="btn btn-primary" onClick={() => handlePay(selected)}>{t("orders.payNow")}</button>
            )}
            {selected.can_cancel && (
              <button className="btn btn--outline" onClick={() => handleCancel(selected)}>{t("orders.cancel")}</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="acc-orders">
      <div className="acc-orders__header">
        <h2 className="acc-orders__title">{t("account.orders")}</h2>
        <p className="acc-orders__count">{orders.length}</p>
      </div>
      {orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
          <p style={{ marginBottom: 20 }}>{t("orders.none")}</p>
          <button className="btn btn-primary" onClick={() => navigate("catalogue")}>{t("cart.seeCollection")}</button>
        </div>
      ) : (
        <div className="acc-orders__list">
          {orders.map((order) => {
            const color = STATUS_COLORS[order.status];
            return (
              <button className="acc-orders__row" key={order.id} onClick={() => select(order)}>
                <div className="acc-orders__row-main">
                  <div className="acc-orders__row-left">
                    <p className="acc-orders__row-id">{order.order_number}</p>
                    <p className="acc-orders__row-date">{formatDate(order.created_at, lang)}</p>
                  </div>
                  <div className="acc-orders__row-center">
                    {order.items.slice(0, 2).map((item) => (
                      <p key={item.id} className="acc-orders__row-item">{item.product_name} <span>×{item.quantity}</span></p>
                    ))}
                    {order.items.length > 2 && <p className="acc-orders__row-item">+{order.items.length - 2}</p>}
                  </div>
                  <div className="acc-orders__row-right">
                    <span className="acc-orders__status-badge" style={{ color, borderColor: color }}>{order.status_display}</span>
                    <span className="acc-orders__row-total">{formatPrice(order.total, lang)}</span>
                  </div>
                </div>
                <span className="acc-orders__row-arrow">→</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
