import { useEffect, useState } from "react";
import { getWilayas, updateWilaya } from "../../services/adminService";
import { apiError } from "../../lib/format";

// Tarifs de livraison par wilaya, modifiables directement dans le tableau
export default function AdminDelivery() {
  const [wilayas, setWilayas] = useState([]);
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { getWilayas().then(setWilayas).catch(() => setError("Impossible de charger les wilayas.")); }, []);

  const save = async (w, field, value) => {
    if (String(w[field]) === String(value)) return;
    try {
      const maj = await updateWilaya(w.code, { [field]: value });
      setWilayas((ws) => ws.map((x) => (x.code === w.code ? maj : x)));
      setSaved(w.code);
      setTimeout(() => setSaved(null), 1500);
    } catch (err) { setError(apiError(err)); }
  };

  const visibles = wilayas.filter((w) => !search || `${w.code} ${w.name}`.toLowerCase().includes(search.toLowerCase()));
  const champ = (w, field, type = "number") => (
    <input key={`${w.code}-${field}-${w[field]}`} className="admin-inline-input" type={type} min="0" defaultValue={type === "number" ? Number(w[field]) : w[field]}
      onBlur={(e) => save(w, field, e.target.value)} aria-label={`${field} ${w.name}`} />
  );

  return (
    <div className="admin-products">
      <div className="admin-section__header">
        <h2 className="admin-section__title">Livraison</h2>
        <input className="admin-search" style={{ maxWidth: 260 }} type="search" placeholder="🔍 Wilaya…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <p className="admin-muted">Modifiez un tarif puis cliquez ailleurs : il est enregistré aussitôt et appliqué aux nouvelles commandes.</p>
      {error && <p className="admin-error">{error}</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Code</th><th>Wilaya</th><th>Domicile (DA)</th><th>Express (DA)</th><th>Bureau / relais (DA)</th><th>Délai</th><th>Livrée</th><th></th></tr></thead>
          <tbody>
            {visibles.map((w) => (
              <tr key={w.code}>
                <td>{String(w.code).padStart(2, "0")}</td>
                <td>{w.name} <span className="admin-muted" dir="rtl">{w.name_ar}</span></td>
                <td>{champ(w, "standard_price")}</td>
                <td>{champ(w, "express_price")}</td>
                <td>{champ(w, "relay_price")}</td>
                <td>{champ(w, "delay_days", "text")}</td>
                <td><input type="checkbox" checked={w.is_active} onChange={(e) => save(w, "is_active", e.target.checked)} aria-label={`Livrer ${w.name}`} /></td>
                <td>{saved === w.code && <span style={{ color: "#6dbb87" }}>✓</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
