import { useEffect, useState } from "react";
import { getAdminStats, getRevenueData } from "../../services/adminService";
import { formatPrice, PeriodSelect, RevenueBars, STATUS, Variation } from "./adminUtils";

function HBars({ rows, valueKey, format }) {
  const max = Math.max(...rows.map((r) => Number(r[valueKey])), 1);
  if (!rows.length) return <p className="admin-muted">Aucune vente sur la période.</p>;
  return rows.map((r) => (
    <div key={r.name} className="admin-hbar">
      <span>{r.name}</span>
      <div className="admin-hbar__track"><div className="admin-hbar__fill" style={{ width: `${(Number(r[valueKey]) / max) * 100}%` }} /></div>
      <span className="admin-hbar__value">{format(r)}</span>
    </div>
  ));
}

export default function AdminStats() {
  const [period, setPeriod] = useState(30);
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAdminStats(period), getRevenueData(period)])
      .then(([s, r]) => { setStats(s); setRevenue(r); })
      .catch(() => setError("Impossible de charger les statistiques."));
  }, [period]);

  if (error) return <p className="admin-error">{error}</p>;
  if (!stats) return <div>Chargement…</div>;

  const totalStatuts = Object.values(stats.status_breakdown).reduce((a, b) => a + b, 0);
  const commandes = revenue.reduce((s, d) => s + d.orders, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="admin-section__header">
        <h2 className="admin-section__title">Statistiques</h2>
        <PeriodSelect value={period} onChange={setPeriod} />
      </div>

      <div className="admin-kpis">
        <div className="admin-kpi"><p className="admin-kpi__label">Chiffre d'affaires</p><p className="admin-kpi__value">{formatPrice(stats.revenue.value)}</p><Variation {...stats.revenue} /></div>
        <div className="admin-kpi"><p className="admin-kpi__label">Commandes</p><p className="admin-kpi__value">{stats.orders.value}</p><Variation {...stats.orders} /></div>
        <div className="admin-kpi"><p className="admin-kpi__label">Panier moyen</p><p className="admin-kpi__value">{formatPrice(stats.avgOrder.value)}</p><Variation {...stats.avgOrder} /></div>
        <div className="admin-kpi"><p className="admin-kpi__label">Annulations</p><p className="admin-kpi__value">{stats.cancelled}</p>
          <span className="admin-kpi__change none">{totalStatuts ? Math.round((stats.cancelled / totalStatuts) * 100) : 0} % des commandes</span></div>
        <div className="admin-kpi"><p className="admin-kpi__label">Clients</p><p className="admin-kpi__value">{stats.clients.total}</p>
          <span className="admin-kpi__change none">+{stats.clients.value} sur la période</span></div>
      </div>

      <div className="admin-card">
        <p className="admin-card__title">Chiffre d'affaires par jour <span className="admin-muted">{commandes} commande(s)</span></p>
        <RevenueBars data={revenue} />
      </div>

      <div className="admin-grid-2">
        <div className="admin-card">
          <p className="admin-card__title">Ventes par catégorie</p>
          <HBars rows={stats.sales_by_category} valueKey="revenue" format={(r) => `${formatPrice(r.revenue)} · ${r.quantity} art.`} />
        </div>
        <div className="admin-card">
          <p className="admin-card__title">Produits les plus vendus</p>
          <HBars rows={stats.top_products} valueKey="quantity" format={(r) => `${r.quantity} vendus`} />
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="admin-card">
          <p className="admin-card__title">Commandes par statut</p>
          <HBars rows={Object.entries(stats.status_breakdown).map(([k, n]) => ({ name: STATUS[k].label, n }))}
            valueKey="n" format={(r) => `${r.n} (${totalStatuts ? Math.round((r.n / totalStatuts) * 100) : 0} %)`} />
        </div>
        <div className="admin-card">
          <p className="admin-card__title">Stock bas ({stats.low_stock_count})</p>
          {stats.low_stock.length === 0 ? <p className="admin-muted">Aucun produit sous son seuil d'alerte.</p> : (
            <table className="admin-table"><tbody>
              {stats.low_stock.map((p) => (
                <tr key={p.id}><td>{p.name}</td><td style={{ color: p.stock === 0 ? "#cc4444" : "var(--warning-text)" }}>{p.stock === 0 ? "Rupture" : `${p.stock} restant(s)`}</td><td className="admin-muted">seuil {p.threshold}</td></tr>
              ))}
            </tbody></table>
          )}
        </div>
      </div>
    </div>
  );
}
