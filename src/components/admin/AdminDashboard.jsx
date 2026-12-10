import { useEffect, useState } from "react";
import { getAdminOrders, getAdminStats, getRevenueData } from "../../services/adminService";
import { Badge, formatDate, formatPrice, list, PeriodSelect, RevenueBars, STATUS, Variation } from "./adminUtils";
import "./AdminDashboard.css";

export default function AdminDashboard({ setActive }) {
  const [period, setPeriod] = useState(30);
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    Promise.all([getAdminStats(period), getRevenueData(Math.min(period, 30)), getAdminOrders({ page_size: 6 })])
      .then(([s, r, o]) => { setStats(s); setRevenue(r); setRecent(list(o)); })
      .catch(() => setError("Impossible de charger le tableau de bord."));
  }, [period]);

  if (error) return <p className="admin-error">{error}</p>;
  if (!stats) return <div className="admin-dashboard">Chargement…</div>;

  const kpis = [
    { ...stats.revenue, label: "Chiffre d'affaires", value: formatPrice(stats.revenue.value) },
    { ...stats.orders, label: "Commandes", value: stats.orders.value },
    { ...stats.clients, label: "Nouveaux clients", value: stats.clients.value },
    { ...stats.avgOrder, label: "Panier moyen", value: formatPrice(stats.avgOrder.value) },
  ];

  return (
    <div className="admin-dashboard" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="admin-section__header">
        <h2 className="admin-section__title">Tableau de bord</h2>
        <PeriodSelect value={period} onChange={setPeriod} />
      </div>

      {stats.pending_orders > 0 && (
        <div className="admin-alert">
          <span>📦 {stats.pending_orders} commande(s) en attente de confirmation</span>
          <button className="admin-table__btn" onClick={() => setActive("orders")}>Traiter</button>
        </div>
      )}
      {stats.low_stock_count > 0 && (
        <div className="admin-alert">
          <span>⚠ {stats.low_stock_count} produit(s) en stock bas : {stats.low_stock.slice(0, 4).map((p) => `${p.name} (${p.stock})`).join(", ")}</span>
          <button className="admin-table__btn" onClick={() => setActive("products")}>Voir les produits</button>
        </div>
      )}

      <div className="admin-kpis">
        {kpis.map((k) => (
          <div key={k.label} className="admin-kpi">
            <p className="admin-kpi__label">{k.label}</p>
            <p className="admin-kpi__value">{k.value}</p>
            <Variation change={k.change} up={k.up} />
          </div>
        ))}
      </div>
      <p className="admin-muted">Chiffre d'affaires = commandes non annulées passées sur la période (livraison comprise, remises déduites).</p>

      <div className="admin-card">
        <p className="admin-card__title">Chiffre d'affaires par jour ({Math.min(period, 30)} derniers jours)</p>
        <RevenueBars data={revenue} />
      </div>

      <div className="admin-card">
        <p className="admin-card__title">
          Commandes récentes
          <button className="admin-block__see-all" onClick={() => setActive("orders")}>Voir tout →</button>
        </p>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Référence</th><th>Client</th><th>Date</th><th>Wilaya</th><th>Statut</th><th>Total</th></tr></thead>
            <tbody>
              {recent.length === 0 && <tr><td colSpan="6" style={{ textAlign: "center" }}>Aucune commande</td></tr>}
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className="admin-table__id">{o.order_number}</td>
                  <td>{o.shipping_name}</td>
                  <td>{formatDate(o.created_at)}</td>
                  <td>{o.shipping_wilaya}</td>
                  <td><Badge map={STATUS} value={o.status} /></td>
                  <td className="admin-table__price">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
