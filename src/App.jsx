import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider, useCart } from "./context/CartContext";
import { LanguageProvider, useLang } from "./i18n/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useAppNavigate } from "./lib/navigation";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import CartSidebar from "./components/Cart/CartSidebar";
import HomePage from "./pages/HomePage";
import CataloguePage from "./pages/CataloguePage";
import ProductPage from "./pages/ProductPage";
import AuthPage from "./pages/AuthPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import NouveautesPage from "./pages/NouveautesPage";
import PromotionsPage from "./pages/PromotionsPage";
import AboutPage from "./pages/AboutPage";
import AccountPage from "./pages/AccountPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import AdminPage from "./pages/AdminPage";
import NotFoundPage from "./pages/NotFoundPage";
import SettingsPage from "./pages/SettingsPage";
import "./styles/globals.css";

/** Remonte en haut de page à chaque changement d'adresse. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/** Réservé aux personnes connectées (et au personnel pour l'admin). */
function Protected({ children, staff = false }) {
  const { isAuthenticated, isStaff, checking } = useAuth();
  const location = useLocation();
  const { t } = useLang();
  if (checking) return <div className="page-loading">{t("common.loading")}</div>;
  if (!isAuthenticated) return <Navigate to="/connexion" replace state={{ from: location.pathname + location.search }} />;
  if (staff && !isStaff) return <Navigate to="/" replace />;
  return children;
}

function Layout({ children, full = false }) {
  const navigate = useAppNavigate();
  const { user, logout } = useAuth();
  const cart = useCart();
  const { pathname } = useLocation();
  if (full) return children;

  const handleLogout = () => { logout(); navigate("home"); };
  return (
    <>
      <Navbar
        cartCount={cart.count}
        navigate={navigate}
        currentPath={pathname}
        onCartOpen={cart.openCart}
        user={user}
        onLogout={handleLogout}
      />
      <main>{children}</main>
      <Footer navigate={navigate} />
      <CartSidebar navigate={navigate} />
    </>
  );
}

function AppRoutes() {
  const navigate = useAppNavigate();
  const { addToCart } = useCart();
  const { setUser, logout } = useAuth();
  const location = useLocation();

  // Session expirée pendant la navigation : on revient à l'état déconnecté
  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener("session-expired", onExpired);
    return () => window.removeEventListener("session-expired", onExpired);
  }, [logout]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    const from = location.state?.from;
    if (from) navigate(from, null, { replace: true });
    else navigate(userData.is_staff ? "admin" : "account", null, { replace: true });
  };

  const shop = { onAddToCart: addToCart, navigate };

  return (
    <Routes>
      <Route path="/" element={<Layout><HomePage {...shop} /></Layout>} />
      <Route path="/collection" element={<Layout><CataloguePage {...shop} /></Layout>} />
      <Route path="/nouveautes" element={<Layout><NouveautesPage {...shop} /></Layout>} />
      <Route path="/promotions" element={<Layout><PromotionsPage {...shop} /></Layout>} />
      <Route path="/a-propos" element={<Layout><AboutPage navigate={navigate} /></Layout>} />
      <Route path="/parametres" element={<Layout><SettingsPage /></Layout>} />
      <Route path="/produit/:slug" element={<Layout><ProductPage {...shop} /></Layout>} />

      <Route path="/connexion" element={<Layout><AuthPage key="login" navigate={navigate} defaultTab="login" onLoginSuccess={handleLoginSuccess} /></Layout>} />
      <Route path="/inscription" element={<Layout><AuthPage key="register" navigate={navigate} defaultTab="register" onLoginSuccess={handleLoginSuccess} /></Layout>} />
      <Route path="/mot-de-passe-oublie" element={<Layout><ForgotPasswordPage navigate={navigate} /></Layout>} />
      <Route path="/reinitialiser-mot-de-passe" element={<Layout><ResetPasswordPage navigate={navigate} /></Layout>} />

      <Route path="/compte/:section?" element={<Layout><Protected><AccountPage navigate={navigate} /></Protected></Layout>} />
      <Route path="/commande" element={<Layout full><Protected><CheckoutPage navigate={navigate} /></Protected></Layout>} />
      <Route path="/commande/confirmation/:id" element={<Layout><Protected><OrderConfirmationPage navigate={navigate} /></Protected></Layout>} />
      <Route path="/admin/:section?" element={<Layout full><Protected staff><AdminPage navigate={navigate} /></Protected></Layout>} />

      {/* Anciennes adresses */}
      <Route path="/catalogue" element={<Navigate to="/collection" replace />} />
      <Route path="*" element={<Layout><NotFoundPage navigate={navigate} /></Layout>} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <ScrollToTop />
              <AppRoutes />
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
