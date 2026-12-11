import { useState, useEffect } from "react";
import SearchBar from "../ui/SearchBar";
import { useLang } from "../../i18n/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { ROUTES } from "../../lib/navigation";
import "./Navbar.css";

const NAV_LINKS = [
  { key: "nav.collection", page: "catalogue" },
  { key: "nav.new",        page: "nouveautes" },
  { key: "nav.promotions", page: "promotions" },
  { key: "nav.about",      page: "about" },
];

export default function Navbar({ cartCount = 0, navigate, currentPath = "/", onCartOpen, user, onLogout }) {
  const { t, toggleLang } = useLang();
  const { theme, toggleTheme } = useTheme();
  const themeLabel = theme === "dark" ? t("nav.themeLight") : t("nav.themeDark");
  const [scrolled, setScrolled]     = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => setDrawerOpen(false), [currentPath]);

  const isActive = (page) => currentPath.startsWith(ROUTES[page]);
  const handleNavigate = (page) => { setDrawerOpen(false); navigate(page); };
  const accountPage = user ? (user.is_staff ? "admin" : "account") : "login";
  const accountLabel = user ? (user.is_staff ? t("nav.admin") : user.firstName || t("nav.account")) : t("nav.login");

  return (
    <>
      <nav className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
        <a href="/" className="navbar__logo" onClick={(e) => { e.preventDefault(); handleNavigate("home"); }}>
          Abayas<span>Vente</span>
        </a>

        <ul className="navbar__links">
          {NAV_LINKS.map((link) => (
            <li key={link.page}>
              <a
                href={ROUTES[link.page]}
                className={`navbar__link ${isActive(link.page) ? "navbar__link--active" : ""}`}
                onClick={(e) => { e.preventDefault(); handleNavigate(link.page); }}
              >
                {t(link.key)}
              </a>
            </li>
          ))}
        </ul>

        <div className="navbar__actions">
          <button className="navbar__icon navbar__lang" onClick={toggleLang} title="Langue / اللغة">
            {t("nav.language")}
          </button>
          <button className="navbar__icon navbar__theme" onClick={toggleTheme} title={themeLabel} aria-label={themeLabel}>
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button className="navbar__icon" onClick={() => setSearchOpen(true)} aria-label={t("nav.search")}>🔍</button>
          {user && !user.is_staff && (
            <button className="navbar__icon" onClick={() => handleNavigate("favorites")} aria-label={t("nav.favorites")} title={t("nav.favorites")}>♡</button>
          )}
          <button
            className={`navbar__icon ${(currentPath.startsWith("/compte") || currentPath.startsWith("/admin")) ? "navbar__icon--active" : ""}`}
            onClick={() => handleNavigate(accountPage)}
            title={accountLabel}
            aria-label={accountLabel}
          >
            {user?.is_staff ? "⚙️" : "👤"}
          </button>
          {user && <button className="navbar__icon" onClick={onLogout} title={t("nav.logout")} aria-label={t("nav.logout")}>🚪</button>}
          <button className="navbar__cart" onClick={onCartOpen}>
            🛒 <span className="navbar__cart-label">{t("nav.cart")}</span>
            {cartCount > 0 && <span className="navbar__cart-count">{cartCount}</span>}
          </button>
          <button
            className={`navbar__hamburger ${drawerOpen ? "navbar__hamburger--open" : ""}`}
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label="Menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>

      <div className={`navbar__drawer ${drawerOpen ? "navbar__drawer--open" : ""}`}>
        <div className="navbar__drawer-links">
          {NAV_LINKS.map((link) => (
            <button
              key={link.page}
              className={`navbar__drawer-link ${isActive(link.page) ? "navbar__drawer-link--active" : ""}`}
              onClick={() => handleNavigate(link.page)}
            >
              {t(link.key)}
            </button>
          ))}
        </div>
        <div className="navbar__drawer-actions">
          <button className="navbar__drawer-link" onClick={() => handleNavigate(accountPage)}>
            {user?.is_staff ? "⚙️" : "👤"} {accountLabel}
          </button>
          {user && !user.is_staff && (
            <button className="navbar__drawer-link" onClick={() => handleNavigate("favorites")}>♡ {t("nav.favorites")}</button>
          )}
          {user && (
            <button className="navbar__drawer-link" onClick={() => { setDrawerOpen(false); onLogout(); }}>
              🚪 {t("nav.logout")}
            </button>
          )}
          <button className="navbar__drawer-link" onClick={() => { setDrawerOpen(false); setSearchOpen(true); }}>
            🔍 {t("nav.search")}
          </button>
          <button className="navbar__drawer-link" onClick={toggleLang}>🌐 {t("nav.language")}</button>
          <button className="navbar__drawer-link" onClick={toggleTheme}>{theme === "dark" ? "☀" : "☾"} {themeLabel}</button>
          <button className="navbar__drawer-link" onClick={() => handleNavigate("settings")}>⚙ {t("footer.settings")}</button>
          <button className="navbar__drawer-cart" onClick={() => { setDrawerOpen(false); onCartOpen(); }}>
            🛒 {t("nav.cart")} {cartCount > 0 && <span className="navbar__cart-count">{cartCount}</span>}
          </button>
        </div>
      </div>

      <SearchBar isOpen={searchOpen} onClose={() => setSearchOpen(false)} navigate={navigate} />
    </>
  );
}
