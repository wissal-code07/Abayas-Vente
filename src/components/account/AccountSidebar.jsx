import { useLang } from "../../i18n/LanguageContext";
import "./AccountSidebar.css";

export const ACCOUNT_SECTIONS = [
  { key: "dashboard", slug: "",          icon: "◈", label: "account.dashboard" },
  { key: "orders",    slug: "commandes", icon: "◻", label: "account.orders" },
  { key: "favorites", slug: "favoris",   icon: "♡", label: "account.favorites" },
  { key: "addresses", slug: "adresses",  icon: "◇", label: "account.addresses" },
  { key: "profile",   slug: "profil",    icon: "◯", label: "account.profile" },
  { key: "settings",  slug: "parametres", icon: "⚙", label: "account.settings" },
];

export default function AccountSidebar({ activeSection, setActiveSection, user, onLogout }) {
  const { t } = useLang();
  return (
    <aside className="account-sidebar">
      <div className="account-sidebar__user">
        <div className="account-sidebar__avatar">{user.avatar}</div>
        <div className="account-sidebar__user-info">
          <p className="account-sidebar__name">{user.firstName} {user.lastName}</p>
          <p className="account-sidebar__email">{user.email}</p>
        </div>
      </div>
      <nav className="account-sidebar__nav">
        {ACCOUNT_SECTIONS.map((item) => (
          <button
            key={item.key}
            className={`account-sidebar__item ${activeSection === item.key ? "account-sidebar__item--active" : ""}`}
            onClick={() => setActiveSection(item.key)}
            aria-current={activeSection === item.key ? "page" : undefined}
          >
            <span className="account-sidebar__item-icon">{item.icon}</span>
            <span className="account-sidebar__item-label">{t(item.label)}</span>
            <span className="account-sidebar__item-arrow">›</span>
          </button>
        ))}
      </nav>
      <div className="account-sidebar__footer">
        <button className="account-sidebar__logout" onClick={onLogout}>← {t("nav.logout")}</button>
      </div>
    </aside>
  );
}
