import { useEffect, useState } from "react";
import { deleteAdminReview, getAdminReviews, updateReview } from "../../services/adminService";
import { formatDate, list } from "./adminUtils";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => getAdminReviews({ page_size: 1000 }).then((d) => setReviews(list(d))).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const toggle = async (r) => {
    const maj = await updateReview(r.id, { is_visible: !r.is_visible });
    setReviews((rs) => rs.map((x) => (x.id === r.id ? maj : x)));
  };
  const remove = async (r) => {
    if (!window.confirm("Supprimer définitivement cet avis ?")) return;
    await deleteAdminReview(r.id);
    load();
  };

  return (
    <div className="admin-products">
      <div className="admin-section__header"><h2 className="admin-section__title">Avis clients</h2></div>
      <p className="admin-muted">Un avis masqué n'apparaît plus sur la fiche produit ni dans la note moyenne.</p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Date</th><th>Produit</th><th>Client</th><th>Note</th><th>Commentaire</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {!loading && reviews.length === 0 && <tr><td colSpan="7" style={{ textAlign: "center" }}>Aucun avis</td></tr>}
            {reviews.map((r) => (
              <tr key={r.id} style={!r.is_visible ? { opacity: 0.5 } : undefined}>
                <td>{formatDate(r.created_at)}</td>
                <td>{r.product_name}</td>
                <td>{r.user_email}{r.verified_purchase && <div style={{ color: "#6dbb87", fontSize: 11 }}>✓ achat vérifié</div>}</td>
                <td style={{ color: "var(--gold)", whiteSpace: "nowrap" }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</td>
                <td style={{ maxWidth: 320 }}>{r.comment || <span className="admin-muted">—</span>}</td>
                <td>{r.is_visible ? "Visible" : "Masqué"}</td>
                <td><div className="admin-table__actions">
                  <button className="admin-table__btn" onClick={() => toggle(r)}>{r.is_visible ? "Masquer" : "Afficher"}</button>
                  <button className="admin-table__btn admin-table__btn--danger" onClick={() => remove(r)}>🗑</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
