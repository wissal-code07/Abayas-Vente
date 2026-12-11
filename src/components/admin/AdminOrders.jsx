import { useEffect, useState } from "react";
import { exportOrdersCsv, getAdminOrder, getAdminOrders, updateOrder } from "../../services/adminService";
import { apiError } from "../../lib/format";
import { Badge, formatDate, formatPrice, list, PAYMENT_STATUS, STATUS } from "./adminUtils";
import "./AdminOrders.css";

const FILTRES = ["tous", "pending", "confirmed", "shipped", "delivered", "cancelled"];
const PAGE_SIZE = 15;

function OrderDetail({ id, onBack, onChanged }) {
  const [order, setOrder] = useState(null);
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAdminOrder(id).then((o) => { setOrder(o); setTracking(o.tracking_number || ""); }).catch((e) => setError(apiError(e)));
  }, [id]);

  const save = async (data, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setSaving(true);
    setError("");
    try {
      const o = await updateOrder(order.id, data);
      setOrder(o);
      setNote("");
      onChanged();
    } catch (e) {
      setError(apiError(e));
    } finally {
      setSaving(false);
    }
  };

  if (!order) return <div>{error || "Chargement…"}</div>;

  return (
    <div className="admin-orders">
      <button className="admin-back-btn" style={{ alignSelf: "flex-start" }} onClick={onBack}>← Retour aux commandes</button>
      <div className="admin-orders__detail" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="admin-orders__detail-header">
          <div>
            <h2 className="admin-section__title">{order.order_number}</h2>
            <p className="admin-muted">{formatDate(order.created_at, true)} — {order.customer_email || "client supprimé"}</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Badge map={STATUS} value={order.status} />
            <Badge map={PAYMENT_STATUS} value={order.payment_status} />
          </div>
        </div>

        <div className="admin-grid-2">
          <div className="admin-card">
            <p className="admin-card__title">Livraison</p>
            <p>{order.shipping_name} — <a href={`tel:${order.shipping_phone}`}>{order.shipping_phone}</a></p>
            <p className="admin-muted">{order.shipping_address}, {order.shipping_city}, {order.shipping_wilaya}</p>
            <p className="admin-muted" style={{ marginTop: 8 }}>{order.delivery_method_display} · {order.payment_method_display}</p>
            {order.notes && <p style={{ marginTop: 8, fontStyle: "italic" }}>« {order.notes} »</p>}
          </div>
          <div className="admin-card">
            <p className="admin-card__title">Montants</p>
            <table className="admin-table"><tbody>
              <tr><td>Sous-total</td><td style={{ textAlign: "right" }}>{formatPrice(order.subtotal)}</td></tr>
              {Number(order.discount) > 0 && <tr><td>Remise ({order.coupon_code})</td><td style={{ textAlign: "right" }}>− {formatPrice(order.discount)}</td></tr>}
              <tr><td>Livraison</td><td style={{ textAlign: "right" }}>{formatPrice(order.delivery_price)}</td></tr>
              <tr><td><strong>Total</strong></td><td style={{ textAlign: "right" }}><strong>{formatPrice(order.total)}</strong></td></tr>
            </tbody></table>
          </div>
        </div>

        <div className="admin-card">
          <p className="admin-card__title">Articles ({order.items_count})</p>
          <table className="admin-table">
            <thead><tr><th>Produit</th><th>Taille</th><th>Couleur</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.product_name}</td><td>{i.size || "—"}</td><td>{i.color || "—"}</td>
                  <td>{i.quantity}</td><td>{formatPrice(i.product_price)}</td><td>{formatPrice(i.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="admin-card">
          <p className="admin-card__title">Traitement</p>
          {order.allowed_transitions.length === 0 ? (
            <p className="admin-muted">Cette commande est {order.status_display.toLowerCase()} : son statut ne peut plus changer.</p>
          ) : (
            <>
              <input className="admin-search" style={{ marginBottom: 12, width: "100%", maxWidth: 560 }} placeholder="Note (facultative, visible dans l'historique)"
                value={note} onChange={(e) => setNote(e.target.value)} maxLength={255} />
              <div className="admin-orders__status-btns">
                {order.allowed_transitions.map((tr) => (
                  <button key={tr.value} className="admin-orders__status-btn" disabled={saving}
                    style={{ color: STATUS[tr.value].color, borderColor: STATUS[tr.value].color }}
                    onClick={() => save({ status: tr.value, note, tracking_number: tracking },
                      tr.value === "cancelled" ? "Annuler cette commande ? Le stock sera rétabli et le client prévenu." : null)}>
                    → {tr.label}
                  </button>
                ))}
              </div>
              <p className="admin-muted" style={{ marginTop: 8 }}>Le client reçoit un e-mail à chaque changement de statut.</p>
            </>
          )}
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 16, flexWrap: "wrap" }}>
            <label className="admin-form__label" htmlFor="tracking">N° de suivi transporteur</label>
            <input id="tracking" className="admin-search" style={{ maxWidth: 240 }} value={tracking} onChange={(e) => setTracking(e.target.value)} />
            <button className="admin-table__btn" disabled={saving || tracking === (order.tracking_number || "")}
              onClick={() => save({ tracking_number: tracking })}>Enregistrer</button>
          </div>
          {error && <p className="admin-error" style={{ marginTop: 12 }}>{error}</p>}
        </div>

        <div className="admin-card">
          <p className="admin-card__title">Historique</p>
          <ol className="admin-timeline">
            {order.history.map((h, i) => (
              <li key={i}><time>{formatDate(h.created_at, true)}</time><span><Badge map={STATUS} value={h.status} /> {h.note}</span></li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("tous");
  const [dates, setDates] = useState({ date_from: "", date_to: "" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [version, setVersion] = useState(0);

  const params = {
    ...(search && { search }),
    ...(filter !== "tous" && { status: filter }),
    ...(dates.date_from && { date_from: dates.date_from }),
    ...(dates.date_to && { date_to: dates.date_to }),
  };

  useEffect(() => { setPage(1); }, [search, filter, dates]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      getAdminOrders({ ...params, page, page_size: PAGE_SIZE })
        .then((data) => { setOrders(list(data)); setCount(data.count ?? list(data).length); })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filter, dates, page, version]);

  if (selected) {
    return <OrderDetail id={selected} onBack={() => setSelected(null)} onChanged={() => setVersion((v) => v + 1)} />;
  }

  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div className="admin-orders">
      <div className="admin-section__header">
        <h2 className="admin-section__title">Commandes</h2>
        <button className="admin-btn admin-btn--outline" onClick={() => exportOrdersCsv(params)}>⬇ Exporter (CSV / Excel)</button>
      </div>

      <div className="admin-products__controls">
        <input className="admin-search" type="search" placeholder="🔍 N°, client, téléphone, e-mail…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="admin-muted">Du <input type="date" className="admin-period" value={dates.date_from} onChange={(e) => setDates({ ...dates, date_from: e.target.value })} /></label>
        <label className="admin-muted">au <input type="date" className="admin-period" value={dates.date_to} onChange={(e) => setDates({ ...dates, date_to: e.target.value })} /></label>
      </div>
      <div className="admin-filter-tabs" style={{ flexWrap: "wrap" }}>
        {FILTRES.map((f) => (
          <button key={f} className={`admin-filter-tab ${filter === f ? "admin-filter-tab--active active" : ""}`} onClick={() => setFilter(f)}>
            {f === "tous" ? "Toutes" : STATUS[f].label}
          </button>
        ))}
      </div>
      <p className="admin-muted">{count} commande(s){loading ? " — chargement…" : ""}</p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Réf.</th><th>Client</th><th>Date</th><th>Wilaya</th><th>Articles</th><th>Statut</th><th>Paiement</th><th>Total</th></tr></thead>
          <tbody>
            {!loading && orders.length === 0 && <tr><td colSpan="8" style={{ textAlign: "center" }}>Aucune commande</td></tr>}
            {orders.map((o) => (
              <tr key={o.id} className="clickable" onClick={() => setSelected(o.id)}>
                <td className="admin-table__id">{o.order_number}</td>
                <td>{o.shipping_name}<div className="admin-muted">{o.shipping_phone}</div></td>
                <td>{formatDate(o.created_at)}</td>
                <td>{o.shipping_wilaya}</td>
                <td>{o.items_count}</td>
                <td><Badge map={STATUS} value={o.status} /></td>
                <td><Badge map={PAYMENT_STATUS} value={o.payment_status} /><div className="admin-muted">{o.payment_method_display}</div></td>
                <td className="admin-table__price">{formatPrice(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="admin-pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>←</button>
          <span>Page {page} / {pages}</span>
          <button disabled={page === pages} onClick={() => setPage((p) => p + 1)}>→</button>
        </div>
      )}
    </div>
  );
}
