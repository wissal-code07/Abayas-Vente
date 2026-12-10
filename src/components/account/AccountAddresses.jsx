import { useState, useEffect } from "react";
import { getCheckoutConfig } from "../../services/orderService";
import { apiError } from "../../lib/format";
import { getAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress } from "../../services/authService";
import "./AccountAddresses.css";



const emptyForm = { label: "", first_name: "", last_name: "", address: "", city: "", wilaya: "", phone: "" };

export default function AccountAddresses() {
  const [wilayas, setWilayas] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadAddresses();
    getCheckoutConfig().then((c) => setWilayas(c.wilayas)).catch(() => {});
  }, []);

  const loadAddresses = async () => {
    try {
      const data = await getAddresses();
      // ✅ Correction : si data est un objet avec 'results', on prend results
      const addressesArray = Array.isArray(data) ? data : data.results || [];
      setAddresses(addressesArray);
    } catch (err) {
      console.error("Erreur chargement adresses:", err);
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  const setField = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.first_name.trim()) e.first_name = "Requis";
    if (!form.last_name.trim())  e.last_name  = "Requis";
    if (!form.address.trim())   e.address   = "Requis";
    if (!form.city.trim())      e.city      = "Requis";
    if (!form.wilaya)           e.wilaya    = "Sélectionnez une wilaya";
    if (!/^\+?[\d\s.-]{9,20}$/.test(form.phone)) e.phone = "Numéro invalide";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    try {
      if (editId !== null) {
        await updateAddress(editId, form);
      } else {
        await createAddress(form);
      }
      await loadAddresses(); // recharger la liste après modification
      resetForm();
    } catch (err) {
      setErrors({ form: apiError(err) });
    }
  };

  const handleEdit = (addr) => {
    setForm({
      label: addr.label || "",
      first_name: addr.first_name,
      last_name: addr.last_name,
      address: addr.address,
      city: addr.city,
      wilaya: addr.wilaya,
      phone: addr.phone,
    });
    setEditId(addr.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Supprimer cette adresse ?")) {
      try {
        await deleteAddress(id);
        await loadAddresses();
      } catch (err) {
        console.error(err);
        alert("Impossible de supprimer.");
      }
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
      await loadAddresses();
    } catch (err) {
      console.error(err);
      alert("Impossible de définir cette adresse par défaut.");
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
    setErrors({});
  };

  if (loading) return <div className="acc-addresses">Chargement...</div>;

  return (
    <div className="acc-addresses">
      <div className="acc-addresses__header">
        <h2 className="acc-addresses__title">Mes Adresses</h2>
        {!showForm && (
          <button className="btn btn--primary acc-addresses__add-btn" onClick={() => setShowForm(true)}>
            + Ajouter une adresse
          </button>
        )}
      </div>

      {showForm && (
        <form className="acc-addresses__form" onSubmit={handleSubmit} noValidate>
          <h3 className="acc-addresses__form-title">{editId ? "Modifier l'adresse" : "Nouvelle adresse"}</h3>
          <div className="acc-addresses__form-row">
            <div className="acc-addresses__field">
              <label className="acc-addresses__label">Étiquette (ex: Domicile)</label>
              <input className="acc-addresses__input" type="text" value={form.label} onChange={setField("label")} />
            </div>
          </div>
          <div className="acc-addresses__form-row acc-addresses__form-row--2">
            <div className={`acc-addresses__field ${errors.first_name ? "acc-addresses__field--error" : ""}`}>
              <label className="acc-addresses__label">Prénom *</label>
              <input className="acc-addresses__input" type="text" value={form.first_name} onChange={setField("first_name")} />
              {errors.first_name && <p className="acc-addresses__error">{errors.first_name}</p>}
            </div>
            <div className={`acc-addresses__field ${errors.last_name ? "acc-addresses__field--error" : ""}`}>
              <label className="acc-addresses__label">Nom *</label>
              <input className="acc-addresses__input" type="text" value={form.last_name} onChange={setField("last_name")} />
              {errors.last_name && <p className="acc-addresses__error">{errors.last_name}</p>}
            </div>
          </div>
          <div className={`acc-addresses__field ${errors.address ? "acc-addresses__field--error" : ""}`}>
            <label className="acc-addresses__label">Adresse *</label>
            <input className="acc-addresses__input" type="text" placeholder="N° Rue, Quartier" value={form.address} onChange={setField("address")} />
            {errors.address && <p className="acc-addresses__error">{errors.address}</p>}
          </div>
          <div className="acc-addresses__form-row acc-addresses__form-row--2">
            <div className={`acc-addresses__field ${errors.city ? "acc-addresses__field--error" : ""}`}>
              <label className="acc-addresses__label">Ville *</label>
              <input className="acc-addresses__input" type="text" value={form.city} onChange={setField("city")} />
              {errors.city && <p className="acc-addresses__error">{errors.city}</p>}
            </div>
            <div className={`acc-addresses__field ${errors.wilaya ? "acc-addresses__field--error" : ""}`}>
              <label className="acc-addresses__label">Wilaya *</label>
              <select className="acc-addresses__input acc-addresses__select" value={form.wilaya} onChange={setField("wilaya")}>
                <option value="">Sélectionner...</option>
                {wilayas.map(w => <option key={w.code} value={w.name}>{String(w.code).padStart(2, "0")} - {w.name}</option>)}
                {form.wilaya && !wilayas.some(w => w.name === form.wilaya) && <option value={form.wilaya}>{form.wilaya}</option>}
              </select>
              {errors.wilaya && <p className="acc-addresses__error">{errors.wilaya}</p>}
            </div>
          </div>
          <div className={`acc-addresses__field ${errors.phone ? "acc-addresses__field--error" : ""}`}>
            <label className="acc-addresses__label">Téléphone *</label>
            <input className="acc-addresses__input" type="tel" placeholder="+213 555 000 000" value={form.phone} onChange={setField("phone")} />
            {errors.phone && <p className="acc-addresses__error">{errors.phone}</p>}
          </div>
          {errors.form && <p className="acc-addresses__error">{errors.form}</p>}
          <div className="acc-addresses__form-actions">
            <button type="submit" className="btn btn--primary">{editId ? "Enregistrer" : "Ajouter l'adresse"}</button>
            <button type="button" className="btn btn--outline" onClick={resetForm}>Annuler</button>
          </div>
        </form>
      )}

      <div className="acc-addresses__grid">
        {addresses.map(addr => (
          <div key={addr.id} className={`acc-addresses__card ${addr.is_default ? "acc-addresses__card--default" : ""}`}>
            {addr.is_default && <span className="acc-addresses__default-badge">Par défaut</span>}
            {addr.label && <p className="acc-addresses__card-label">{addr.label}</p>}
            <p className="acc-addresses__card-name">{addr.first_name} {addr.last_name}</p>
            <p className="acc-addresses__card-text">{addr.address}</p>
            <p className="acc-addresses__card-text">{addr.city}, {addr.wilaya}</p>
            <p className="acc-addresses__card-text">{addr.phone}</p>
            <div className="acc-addresses__card-actions">
              <button className="acc-addresses__card-btn" onClick={() => handleEdit(addr)}>Modifier</button>
              {!addr.is_default && (
                <>
                  <button className="acc-addresses__card-btn" onClick={() => handleSetDefault(addr.id)}>Définir par défaut</button>
                  <button className="acc-addresses__card-btn acc-addresses__card-btn--delete" onClick={() => handleDelete(addr.id)}>Supprimer</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}