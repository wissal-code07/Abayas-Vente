import { useEffect, useRef, useState } from "react";
import {
  createCategory, createColor, createProduct, createSize, deleteProduct, deleteProductImage, getAdminProducts,
  getCategories, getColors, getSizes, setPrimaryImage, toggleProductStatus, updateProduct, uploadProductImages,
} from "../../services/adminService";
import { apiError } from "../../lib/format";
import { formatPrice, list } from "./adminUtils";
import "./AdminProducts.css";

const VIDE = {
  name: "", name_ar: "", category: "", price: "", old_price: "", badge: "", stock: 0, low_stock_threshold: 3,
  is_active: true, description: "", description_ar: "", colors: [], sizes: [], variants: [],
};

function ProductForm({ product, categories, colors, sizes, onClose, onSaved, onReferentiel }) {
  const [form, setForm] = useState(() => product ? {
    ...VIDE, ...product,
    category: product.category || "", old_price: product.old_price || "",
    variants: (product.variants || []).map((v) => ({ size: v.size, color: v.color, stock: v.stock })),
  } : VIDE);
  const [images, setImages] = useState(product?.images || []);
  const [newFiles, setNewFiles] = useState([]);
  const [primaryNew, setPrimaryNew] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef(null);
  const previews = useRef(new Map());
  const preview = (file) => {
    if (!previews.current.has(file)) previews.current.set(file, URL.createObjectURL(file));
    return previews.current.get(file);
  };
  useEffect(() => () => previews.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const toggle = (field, id) => setForm((f) => ({
    ...f, [field]: f[field].includes(id) ? f[field].filter((x) => x !== id) : [...f[field], id],
  }));

  // Crée une ligne de stock pour chaque combinaison taille × couleur sélectionnée
  const genererVariantes = () => {
    const tailles = form.sizes.length ? form.sizes : [null];
    const couleurs = form.colors.length ? form.colors : [null];
    const existantes = new Map(form.variants.map((v) => [`${v.size}-${v.color}`, v.stock]));
    setForm((f) => ({
      ...f,
      variants: tailles.flatMap((s) => couleurs.map((c) => ({ size: s, color: c, stock: existantes.get(`${s}-${c}`) ?? 0 }))),
    }));
  };
  const setVariant = (i, k, v) => setForm((f) => ({ ...f, variants: f.variants.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));
  const stockTotal = form.variants.reduce((s, v) => s + Number(v.stock || 0), 0);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name, name_ar: form.name_ar, category: form.category || null,
        price: form.price, old_price: form.old_price || null, badge: form.badge,
        low_stock_threshold: Number(form.low_stock_threshold) || 0, is_active: form.is_active,
        description: form.description, description_ar: form.description_ar,
        colors: form.colors, sizes: form.sizes,
        variants: form.variants.map((v) => ({ size: v.size || null, color: v.color || null, stock: Number(v.stock) || 0 })),
        ...(form.variants.length === 0 && { stock: Number(form.stock) || 0 }),
      };
      const saved = product ? await updateProduct(product.id, payload) : await createProduct(payload);
      if (newFiles.length) {
        // L'image principale choisie est envoyée en premier
        const ordre = primaryNew !== null ? [newFiles[primaryNew], ...newFiles.filter((_, i) => i !== primaryNew)] : newFiles;
        await uploadProductImages(saved.id, ordre, primaryNew !== null);
      }
      onSaved();
    } catch (err) {
      setError(apiError(err, "Erreur lors de l'enregistrement."));
      setSaving(false);
    }
  };

  const supprimerImage = async (id) => {
    if (!window.confirm("Supprimer cette image ?")) return;
    await deleteProductImage(id);
    setImages((imgs) => {
      const reste = imgs.filter((i) => i.id !== id);
      if (reste.length && !reste.some((i) => i.is_primary)) reste[0] = { ...reste[0], is_primary: true };
      return reste;
    });
  };
  const principale = async (id) => {
    await setPrimaryImage(id);
    setImages((imgs) => imgs.map((i) => ({ ...i, is_primary: i.id === id })));
  };

  const nomTaille = (id) => sizes.find((s) => s.id === id)?.name || "—";
  const nomCouleur = (id) => colors.find((c) => c.id === id)?.name || "—";

  return (
    <div className="admin-form">
      <div className="admin-form__header">
        <h3 className="admin-form__title">{product ? `Modifier « ${product.name} »` : "Nouveau produit"}</h3>
        <button type="button" className="admin-form__close" onClick={onClose} aria-label="Fermer">✕</button>
      </div>
      <form onSubmit={save}>
        <div className="admin-form__grid">
          <div className="admin-form__field"><label className="admin-form__label">Nom *</label>
            <input className="admin-form__input" value={form.name} onChange={set("name")} required maxLength={200} /></div>
          <div className="admin-form__field"><label className="admin-form__label">Nom en arabe</label>
            <input className="admin-form__input" dir="rtl" value={form.name_ar} onChange={set("name_ar")} maxLength={200} /></div>
          <div className="admin-form__field">
            <label className="admin-form__label">Catégorie</label>
            <div style={{ display: "flex", gap: 6 }}>
              <select className="admin-form__input" style={{ flex: 1 }} value={form.category} onChange={set("category")}>
                <option value="">—</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button type="button" className="admin-table__btn" title="Nouvelle catégorie" onClick={() => onReferentiel("category")}>+</button>
            </div>
          </div>
          <div className="admin-form__field"><label className="admin-form__label">Badge</label>
            <select className="admin-form__input" value={form.badge} onChange={set("badge")}>
              <option value="">Aucun</option><option value="new">Nouveau</option><option value="promo">Promotion</option>
            </select></div>
          <div className="admin-form__field"><label className="admin-form__label">Prix (DA) *</label>
            <input className="admin-form__input" type="number" min="0" step="1" value={form.price} onChange={set("price")} required /></div>
          <div className="admin-form__field"><label className="admin-form__label">Ancien prix (barré)</label>
            <input className="admin-form__input" type="number" min="0" step="1" value={form.old_price} onChange={set("old_price")} placeholder="Facultatif" /></div>
          <div className="admin-form__field"><label className="admin-form__label">Seuil d'alerte stock</label>
            <input className="admin-form__input" type="number" min="0" value={form.low_stock_threshold} onChange={set("low_stock_threshold")} /></div>
          <div className="admin-form__field"><label className="admin-form__label">Statut</label>
            <select className="admin-form__input" value={form.is_active ? "1" : "0"} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.value === "1" }))}>
              <option value="1">Actif (visible)</option><option value="0">Inactif (masqué)</option>
            </select></div>
        </div>
        <div className="admin-form__grid" style={{ marginTop: 16 }}>
          <div className="admin-form__field"><label className="admin-form__label">Description</label>
            <textarea className="admin-form__input" rows={3} value={form.description} onChange={set("description")} /></div>
          <div className="admin-form__field"><label className="admin-form__label">Description en arabe</label>
            <textarea className="admin-form__input" rows={3} dir="rtl" value={form.description_ar} onChange={set("description_ar")} /></div>
        </div>

        <div className="admin-form__extras">
          <div className="admin-form__extra-block">
            <p className="admin-form__label">Couleurs <button type="button" className="admin-table__btn" onClick={() => onReferentiel("color")}>+ nouvelle</button></p>
            <div className="admin-form__chips">
              {colors.map((c) => (
                <button key={c.id} type="button" className={`admin-form__chip admin-form__chip--color ${form.colors.includes(c.id) ? "selected" : ""}`}
                  onClick={() => toggle("colors", c.id)} aria-pressed={form.colors.includes(c.id)}>
                  <span className="admin-form__chip-dot" style={{ background: c.hex }} />{c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="admin-form__extra-block">
            <p className="admin-form__label">Tailles <button type="button" className="admin-table__btn" onClick={() => onReferentiel("size")}>+ nouvelle</button></p>
            <div className="admin-form__chips">
              {sizes.map((s) => (
                <button key={s.id} type="button" className={`admin-form__chip ${form.sizes.includes(s.id) ? "selected" : ""}`}
                  onClick={() => toggle("sizes", s.id)} aria-pressed={form.sizes.includes(s.id)}>{s.name}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-card" style={{ marginTop: 16 }}>
          <p className="admin-card__title">
            Stock {form.variants.length > 0 ? `par taille / couleur — total ${stockTotal}` : ""}
            <button type="button" className="admin-table__btn" onClick={genererVariantes} disabled={!form.sizes.length && !form.colors.length}>
              {form.variants.length ? "Mettre à jour les combinaisons" : "Gérer le stock par taille / couleur"}
            </button>
          </p>
          {form.variants.length === 0 ? (
            <div className="admin-form__field" style={{ maxWidth: 200 }}>
              <label className="admin-form__label">Stock total</label>
              <input className="admin-form__input" type="number" min="0" value={form.stock} onChange={set("stock")} />
            </div>
          ) : (
            <div className="admin-variants">
              {form.variants.map((v, i) => (
                <div key={i} className="admin-variants__row">
                  <span>{v.size ? nomTaille(v.size) : "Taille unique"}</span>
                  <span>{v.color ? nomCouleur(v.color) : "Couleur unique"}</span>
                  <input className="admin-inline-input" type="number" min="0" value={v.stock} aria-label="Stock"
                    onChange={(e) => setVariant(i, "stock", e.target.value)} style={Number(v.stock) === 0 ? { borderColor: "#cc4444" } : undefined} />
                  <button type="button" className="admin-table__btn admin-table__btn--danger" aria-label="Retirer"
                    onClick={() => setForm((f) => ({ ...f, variants: f.variants.filter((_, j) => j !== i) }))}>✕</button>
                </div>
              ))}
              <p className="admin-muted">Une combinaison à 0 est affichée « indisponible » aux clientes.</p>
            </div>
          )}
        </div>

        <div className="admin-form__images-section">
          <p className="admin-form__label">Images</p>
          {images.length > 0 && (
            <div className="admin-form__images-existing">
              {images.map((img) => (
                <div key={img.id} className={`admin-form__image-item ${img.is_primary ? "primary" : ""}`}
                  onClick={() => !img.is_primary && principale(img.id)} title={img.is_primary ? "Image principale" : "Définir comme principale"}>
                  <img src={img.image} alt="" />
                  {img.is_primary && <span className="admin-form__image-badge">Principale</span>}
                  <button type="button" className="admin-form__image-delete" onClick={(e) => { e.stopPropagation(); supprimerImage(img.id); }}>✕</button>
                </div>
              ))}
            </div>
          )}
          {newFiles.length > 0 && (
            <>
              <p className="admin-form__images-hint">Nouvelles images — cliquez sur une image pour en faire l'image principale</p>
              <div className="admin-form__images-existing">
                {newFiles.map((file, i) => (
                  <div key={file.name + i} className={`admin-form__image-item ${i === primaryNew ? "primary" : ""}`} onClick={() => setPrimaryNew(i)}>
                    <img src={preview(file)} alt="" />
                    {i === primaryNew && <span className="admin-form__image-badge">Principale</span>}
                    <button type="button" className="admin-form__image-delete"
                      onClick={(ev) => { ev.stopPropagation(); setNewFiles((p) => p.filter((_, j) => j !== i)); setPrimaryNew(null); }}>✕</button>
                  </div>
                ))}
              </div>
            </>
          )}
          <button type="button" className="admin-form__images-add" onClick={() => fileInput.current.click()}>+ Ajouter des images</button>
          <input ref={fileInput} type="file" accept="image/*" multiple style={{ display: "none" }}
            onChange={(e) => { setNewFiles((p) => [...p, ...Array.from(e.target.files)]); e.target.value = ""; }} />
        </div>

        {error && <p className="admin-error" style={{ marginTop: 12 }}>{error}</p>}
        <div className="admin-form__actions">
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</button>
          <button type="button" className="admin-btn admin-btn--outline" onClick={onClose}>Annuler</button>
        </div>
      </form>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("tous");
  const [editing, setEditing] = useState(undefined); // undefined = fermé, null = nouveau

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getAdminProducts({
        page_size: 1000,
        ...(search && { search }),
        ...(filter === "actif" || filter === "inactif" ? { status: filter } : {}),
        ...(filter === "stock" && { low_stock: 1 }),
      });
      setProducts(list(data));
      setError("");
    } catch {
      setError("Impossible de charger les produits.");
    } finally {
      setLoading(false);
    }
  };

  const loadReferentiels = () => {
    getCategories().then(setCategories).catch(() => {});
    getColors().then(setColors).catch(() => {});
    getSizes().then(setSizes).catch(() => {});
  };

  useEffect(loadReferentiels, []);
  useEffect(() => {
    const timer = setTimeout(fetchProducts, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filter]);

  const addReferentiel = async (type) => {
    const nom = window.prompt({ category: "Nom de la catégorie", color: "Nom de la couleur", size: "Taille (ex. XL)" }[type]);
    if (!nom?.trim()) return;
    try {
      if (type === "category") await createCategory({ name: nom.trim() });
      if (type === "size") await createSize({ name: nom.trim(), order: sizes.length });
      if (type === "color") {
        const hex = window.prompt("Code couleur (ex. #1c2541)", "#000000") || "#000000";
        await createColor({ name: nom.trim(), hex });
      }
      loadReferentiels();
    } catch (err) {
      window.alert(apiError(err));
    }
  };

  const handleToggle = async (p) => {
    try { await toggleProductStatus(p.id, !p.is_active); fetchProducts(); } catch (err) { window.alert(apiError(err)); }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Supprimer définitivement « ${p.name} » ? Les commandes passées gardent une copie du nom et du prix.`)) return;
    try { await deleteProduct(p.id); fetchProducts(); } catch (err) { window.alert(apiError(err)); }
  };

  const lowCount = products.filter((p) => p.is_low_stock && p.is_active).length;

  return (
    <div className="admin-products">
      <div className="admin-section__header">
        <h2 className="admin-section__title">Produits</h2>
        <button className="admin-btn admin-btn--primary" onClick={() => setEditing(null)}>+ Ajouter</button>
      </div>

      {editing !== undefined && (
        <ProductForm
          key={editing?.id || "nouveau"}
          product={editing}
          categories={categories} colors={colors} sizes={sizes}
          onReferentiel={addReferentiel}
          onClose={() => setEditing(undefined)}
          onSaved={() => { setEditing(undefined); fetchProducts(); }}
        />
      )}

      <div className="admin-products__controls">
        <input className="admin-search" type="search" placeholder="🔍 Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="admin-filter-tabs">
          {[["tous", "Tous"], ["actif", "Actifs"], ["inactif", "Inactifs"], ["stock", `Stock bas${lowCount ? ` (${lowCount})` : ""}`]].map(([f, l]) => (
            <button key={f} className={`admin-filter-tab ${filter === f ? "admin-filter-tab--active active" : ""}`} onClick={() => setFilter(f)}>{l}</button>
          ))}
        </div>
      </div>

      {error && <p className="admin-error">{error}</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th></th><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Vendus</th><th>Variantes</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            {!loading && products.length === 0 && <tr><td colSpan="9" style={{ textAlign: "center" }}>Aucun produit</td></tr>}
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.primary_image ? <img src={p.primary_image} alt="" className="admin-products__thumb" style={{ objectFit: "cover" }} /> : <div className="admin-products__thumb" />}</td>
                <td><strong>{p.name}</strong>{p.badge && <div className="admin-muted">{p.badge === "new" ? "Nouveau" : "Promotion"}</div>}</td>
                <td>{p.category_name || "—"}</td>
                <td>{formatPrice(p.price)}{p.old_price && <div className="admin-muted" style={{ textDecoration: "line-through" }}>{formatPrice(p.old_price)}</div>}</td>
                <td><span className={`admin-products__stock ${p.is_low_stock ? "admin-products__stock--low" : ""}`}>{p.stock === 0 ? "Rupture" : p.stock}</span></td>
                <td>{p.sold}</td>
                <td className="admin-muted">{p.variants.length ? `${p.variants.length} combinaison(s)` : "—"}</td>
                <td><span className={p.is_active ? "active" : "inactive"}>{p.is_active ? "Actif" : "Inactif"}</span></td>
                <td>
                  <div className="admin-table__actions">
                    <button className="admin-table__btn" onClick={() => setEditing(p)}>Modifier</button>
                    <button className="admin-table__btn admin-table__btn--toggle" onClick={() => handleToggle(p)}>{p.is_active ? "Masquer" : "Activer"}</button>
                    <button className="admin-table__btn admin-table__btn--danger" onClick={() => handleDelete(p)} aria-label="Supprimer">🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
