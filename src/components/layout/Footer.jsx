import { useLang } from "../../i18n/LanguageContext";
import { ROUTES } from "../../lib/navigation";
import ThemeSwitch from "../settings/ThemeSwitch";
import "./Footer.css";

export default function Footer({ navigate }) {
  const { t } = useLang();
  const columns = [
    { title: t("footer.navigation"), links: [
      ["nav.home", "home"], ["nav.collection", "catalogue"], ["nav.new", "nouveautes"], ["nav.promotions", "promotions"],
    ] },
    { title: t("footer.account"), links: [
      ["auth.login", "login"], ["auth.register", "register"], ["account.orders", "orders"], ["account.favorites", "favorites"],
    ] },
  ];

  return (
    <footer className="footer">
      <div className="footer__grid">
        <div>
          <div className="footer__brand">Abayas Vente</div>
          <p className="footer__desc">{t("footer.desc")}</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="footer__heading">{col.title}</p>
            <ul className="footer__links">
              {col.links.map(([key, page]) => (
                <li key={key}>
                  <a href={ROUTES[page]} onClick={(e) => { e.preventDefault(); navigate(page); }}>{t(key)}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="footer__heading">{t("footer.help")}</p>
          <ul className="footer__links">
            <li><span>🚚 {t("footer.delivery")}</span></li>
            <li><span>💳 {t("footer.payment")}</span></li>
            <li><a href={ROUTES.about} onClick={(e) => { e.preventDefault(); navigate("about"); }}>{t("nav.about")}</a></li>
            <li><a href={ROUTES.settings} onClick={(e) => { e.preventDefault(); navigate("settings"); }}>⚙ {t("footer.settings")}</a></li>
          </ul>
        </div>
      </div>
      <div className="footer__bottom">
        <p className="footer__copy">© {new Date().getFullYear()} Abayas Vente — {t("footer.rights")}</p>
        <ThemeSwitch />
      </div>
    </footer>
  );
}
