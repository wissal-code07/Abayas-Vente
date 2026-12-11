// Outils partagés de l'administration
export const formatPrice = (p) => `${new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 0 }).format(Number(p || 0))} DA`;
export const formatDate = (d, time = false) => d ? new Date(d).toLocaleString("fr-FR", time
  ? { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }
  : { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
export const list = (data) => (Array.isArray(data) ? data : data?.results || []);

export const STATUS = {
  pending:   { label: "En attente", color: "#C9A84C" },
  confirmed: { label: "Confirmée",  color: "#4488cc" },
  shipped:   { label: "Expédiée",   color: "#8a6cd1" },
  delivered: { label: "Livrée",     color: "#44aa66" },
  cancelled: { label: "Annulée",    color: "#cc4444" },
};
export const PAYMENT_STATUS = {
  unpaid: { label: "Non payée", color: "#9A9080" },
  paid: { label: "Payée", color: "#44aa66" },
  failed: { label: "Échec", color: "#cc4444" },
  refunded: { label: "Remboursée", color: "#4488cc" },
};

export function Badge({ map, value }) {
  const s = map[value] || { label: value, color: "#9A9080" };
  return <span className="admin-badge" style={{ color: s.color, background: `${s.color}1a` }}>{s.label}</span>;
}

export function Variation({ change, up }) {
  if (change === null || change === undefined) return <span className="admin-kpi__change none">— pas de comparaison</span>;
  return <span className={`admin-kpi__change ${up ? "up" : "down"}`}>{up ? "↑" : "↓"} {Math.abs(change)} % vs période précédente</span>;
}

export const PERIODS = [[7, "7 derniers jours"], [30, "30 derniers jours"], [90, "3 derniers mois"], [365, "12 derniers mois"]];

export function PeriodSelect({ value, onChange }) {
  return (
    <select className="admin-period" value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label="Période">
      {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}

export function RevenueBars({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = Math.ceil(data.length / 15);
  return (
    <div className="admin-bars">
      {data.map((d, i) => (
        <div key={d.date} className="admin-bars__col" title={`${d.date} : ${formatPrice(d.value)} — ${d.orders} commande(s)`}>
          <div className="admin-bars__bar" style={{ height: `${(d.value / max) * 85}%` }} />
          <span className="admin-bars__label">{i % step === 0 ? d.day : ""}</span>
        </div>
      ))}
    </div>
  );
}
