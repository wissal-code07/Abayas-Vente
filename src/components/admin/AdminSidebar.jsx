import "./AdminSidebar.css";

export const ADMIN_SECTIONS = [
  { key: "dashboard", slug: "",             icon: "◈",  label: "Tableau de bord" },
  { key: "orders",    slug: "commandes",    icon: "📦", label: "Commandes" },
  { key: "products",  slug: "produits",     icon: "◻",  label: "Produits" },
  { key: "clients",   slug: "clients",      icon: "👥", label: "Clients" },
  { key: "stats",     slug: "statistiques", icon: "📊", label: "Statistiques" },
  { key: "coupons",   slug: "codes-promo",  icon: "🏷",  label: "Codes promo" },
  { key: "delivery",  slug: "livraison",    icon: "🚚", label: "Livraison" },
  { key: "reviews",   slug: "avis",         icon: "★",  label: "Avis clients" },
  { key: "profile",   slug: "profil",       icon: "👤", label: "Mon profil" },
  { key: "settings",  slug: "parametres",   icon: "⚙",  label: "Paramètres" },
];

export default function AdminSidebar({ active, setActive, navigate }) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <div className="admin-sidebar__brand-logo">AV</div>
        <div>
          <p className="admin-sidebar__brand-name">Abayas Vente</p>
          <p className="admin-sidebar__brand-role">Administration</p>
        </div>
      </div>
      <nav className="admin-sidebar__nav">
        {ADMIN_SECTIONS.map((item) => (
          <button
            key={item.key}
            className={`admin-sidebar__item ${active === item.key ? "admin-sidebar__item--active" : ""}`}
            onClick={() => setActive(item.key)}
            aria-current={active === item.key ? "page" : undefined}
          >
            <span className="admin-sidebar__item-icon">{item.icon}</span>
            <span className="admin-sidebar__item-label">{item.label}</span>
            {active === item.key && <span className="admin-sidebar__item-dot" />}
          </button>
        ))}
      </nav>
      <div className="admin-sidebar__footer">
        <button className="admin-sidebar__back" onClick={() => navigate("home")}>← Retour au site</button>
      </div>
    </aside>
  );
}
