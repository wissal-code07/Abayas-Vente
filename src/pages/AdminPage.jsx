import { useParams } from "react-router-dom";
import AdminSidebar, { ADMIN_SECTIONS } from "../components/admin/AdminSidebar";
import SettingsPanel from "../components/settings/SettingsPanel";
import AdminDashboard from "../components/admin/AdminDashboard";
import AdminProducts from "../components/admin/AdminProducts";
import AdminOrders from "../components/admin/AdminOrders";
import AdminClients from "../components/admin/AdminClients";
import AdminStats from "../components/admin/AdminStats";
import AdminCoupons from "../components/admin/AdminCoupons";
import AdminDelivery from "../components/admin/AdminDelivery";
import AdminReviews from "../components/admin/AdminReviews";
import AdminProfile from "../components/admin/AdminProfile";
import "../components/admin/AdminProducts.css";
import "../components/admin/AdminCommon.css";
import "./AdminPage.css";

export default function AdminPage({ navigate }) {
  const { section = "" } = useParams();
  const active = ADMIN_SECTIONS.find((s) => s.slug === section)?.key || "dashboard";
  const setActive = (key) => {
    const slug = ADMIN_SECTIONS.find((s) => s.key === key)?.slug || "";
    navigate(`/admin${slug ? `/${slug}` : ""}`);
  };

  const renderSection = () => {
    switch (active) {
      case "products": return <AdminProducts />;
      case "orders":   return <AdminOrders />;
      case "clients":  return <AdminClients />;
      case "stats":    return <AdminStats />;
      case "coupons":  return <AdminCoupons />;
      case "delivery": return <AdminDelivery />;
      case "reviews":  return <AdminReviews />;
      case "profile":  return <AdminProfile />;
      case "settings": return <SettingsPanel />;
      default:         return <AdminDashboard setActive={setActive} />;
    }
  };

  return (
    <div className="admin-page" dir="ltr" lang="fr">
      <AdminSidebar active={active} setActive={setActive} navigate={navigate} />
      <main className="admin-page__content">{renderSection()}</main>
    </div>
  );
}
