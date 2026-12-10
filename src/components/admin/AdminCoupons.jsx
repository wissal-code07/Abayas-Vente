import { useEffect, useState } from "react";
import { createCoupon, deleteCoupon, getCoupons, updateCoupon } from "../../services/adminService";
import { apiError } from "../../lib/format";
import { formatDate, formatPrice } from "./adminUtils";

const VIDE = { code: "", type: "percent", value: "", min_amount: 0, max_uses: "", valid_to: "", is_active: true };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  const load = () => getCoupons().then(setCoupons).catch(() => setError("Impossible de charger les codes promo."));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      ...form, code: form.code.trim().toUpperCase(),
      max_uses: form.max_uses === "" ? null : Number(form.max_uses),
      valid_to: form.valid_to ? new Date(`${form.valid_to}T23:59:59`).toISOString() : null,
    };
    try {
      if (form.id) await updateCoupon(form.id, payload);
      else await createCoupon(payload);
      setForm(null);
      load();
    } catch (err) { setError(apiError(err)); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Supprimer le code ${c.code} ?`)) return;
    await deleteCoupon(c.id);
    load();
  };

  return (
    <div className="admin-products">
      <div className="admin-section__header">
        <h2 className="admin-section__title">Codes promo</h2>
        <button className="admin-btn admin-btn--primary" onClick={() => setForm(VIDE)}>+ Nouveau code</button>
      </div>

      {form && (
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form__grid">
            <div className="admin-form__field"><label className="admin-form__label">Code *</label>
              <input className="admin-form__input" required maxLength={30} value={form.code} onChange={set("code")} style={{ textTransform: "uppercase" }} /></div>
            <div className="admin-form__field"><label className="admin-form__label">Type</label>
              <select className="admin-form__input" value={form.type} onChange={set("type")}>
                <option value="percent">Pourcentage (%)</option><option value="fixed">Montant fixe (DA)</option>
              </select></div>
            <div className="admin-form__field"><label className="admin-form__label">Valeur *</label>
              <input className="admin-form__input" type="number" min="0" max={form.type === "percent" ? 100 : undefined} required value={form.value} onChange={set("value")} /></div>
            <div className="admin-form__field"><label className="admin-form__label">Achat minimum (DA)</label>
              <input className="admin-form__input" type="number" min="0" value={form.min_amount} onChange={set("min_amount")} /></div>
            <div className="admin-form__field"><label className="admin-form__label">Utilisations max</label>
              <input className="admin-form__input" type="number" min="1" placeholder="Illimité" value={form.max_uses ?? ""} onChange={set("max_uses")} /></div>
            <div className="admin-form__field"><label className="admin-form__label">Valable jusqu'au</label>
              <input className="admin-form__input" type="date" value={form.valid_to} onChange={set("valid_to")} /></div>
          </div>
          <label className="admin-muted" style={{ display: "flex", gap: 8, marginTop: 12 }}><input type="checkbox" checked={form.is_active} onChange={set("is_active")} /> Actif</label>
          {error && <p className="admin-error">{error}</p>}
          <div className="admin-form__actions">
            <button className="admin-btn admin-btn--primary">Enregistrer</button>
            <button type="button" className="admin-btn admin-btn--outline" onClick={() => setForm(null)}>Annuler</button>
          </div>
        </form>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Code</th><th>Remise</th><th>Minimum</th><th>Utilisations</th><th>Expire</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {coupons.length === 0 && <tr><td colSpan="7" style={{ textAlign: "center" }}>Aucun code promo</td></tr>}
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="admin-table__id">{c.code}</td>
                <td>{c.type === "percent" ? `${Number(c.value)} %` : formatPrice(c.value)}</td>
                <td>{Number(c.min_amount) ? formatPrice(c.min_amount) : "—"}</td>
                <td>{c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                <td>{c.valid_to ? formatDate(c.valid_to) : "—"}</td>
                <td><span className={c.is_active ? "active" : "inactive"}>{c.is_active ? "Actif" : "Inactif"}</span></td>
                <td><div className="admin-table__actions">
                  <button className="admin-table__btn" onClick={() => setForm({ ...c, valid_to: c.valid_to ? c.valid_to.slice(0, 10) : "", max_uses: c.max_uses ?? "" })}>Modifier</button>
                  <button className="admin-table__btn admin-table__btn--danger" onClick={() => remove(c)}>🗑</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
