import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../i18n/LanguageContext";
import AccountSidebar, { ACCOUNT_SECTIONS } from "../components/account/AccountSidebar";
import AccountDashboard from "../components/account/AccountDashboard";
import AccountOrders from "../components/account/AccountOrders";
import AccountFavorites from "../components/account/AccountFavorites";
import AccountAddresses from "../components/account/AccountAddresses";
import AccountProfile from "../components/account/AccountProfile";
import SettingsPanel from "../components/settings/SettingsPanel";
import "./AccountPage.css";

export default function AccountPage({ navigate }) {
  const { user, logout } = useAuth();
  const { t } = useLang();
  const { section = "" } = useParams();
  const active = ACCOUNT_SECTIONS.find((s) => s.slug === section)?.key || "dashboard";

  const setActiveSection = (key) => {
    const slug = ACCOUNT_SECTIONS.find((s) => s.key === key)?.slug || "";
    navigate(`/compte${slug ? `/${slug}` : ""}`);
  };

  const renderSection = () => {
    switch (active) {
      case "orders":    return <AccountOrders navigate={navigate} />;
      case "favorites": return <AccountFavorites navigate={navigate} />;
      case "addresses": return <AccountAddresses />;
      case "profile":   return <AccountProfile />;
      case "settings":  return <SettingsPanel />;
      default:          return <AccountDashboard user={user} setActiveSection={setActiveSection} />;
    }
  };

  return (
    <div className="account-page">
      <div className="account-page__hero">
        <span className="account-page__tag">{t("account.title")}</span>
        <h1 className="account-page__title">{user.firstName} <em>{user.lastName}</em></h1>
        <div className="account-page__line" />
      </div>
      <div className="account-page__layout">
        <AccountSidebar
          activeSection={active}
          setActiveSection={setActiveSection}
          user={{ ...user, avatar: `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() }}
          onLogout={() => { logout(); navigate("home"); }}
        />
        <div className="account-page__content">{renderSection()}</div>
      </div>
    </div>
  );
}
